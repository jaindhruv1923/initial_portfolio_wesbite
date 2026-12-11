import os
import sys
import unittest
from unittest.mock import MagicMock, patch

PROJECT_ROOT = os.path.abspath(
    os.path.join(
        os.path.dirname(__file__),
        "..",
        "projects",
        "kavach",
        "01_KAVACH_Platform",
        "backend",
    )
)
sys.path.insert(0, PROJECT_ROOT)

from app.crew.flows import BaseFlow, KavachDevOpsFlow, listen, router, start


class DummySuccessFlow(BaseFlow):
    @start
    def step_one(self):
        self.state["step1"] = True
        return "step_one_done"

    @listen("step_one")
    def step_two(self):
        self.state["step2"] = True
        return "step_two_done"


class DummyRouterFlow(BaseFlow):
    @start
    def step_start(self):
        self.state["branch"] = "b"
        return "started"

    @router("step_start")
    def route_start(self):
        return self.state.get("branch")

    @listen("a")
    def step_a(self):
        self.state["reached"] = "A"
        return "A_done"

    @listen("b")
    def step_b(self):
        self.state["reached"] = "B"
        return "B_done"


class DummyNoStartFlow(BaseFlow):
    def step_without_decorator(self):
        return "nothing"


class TestFlows(unittest.TestCase):
    def test_decorators_metadata(self):
        @start
        def sample_start():
            pass

        @listen("target_a")
        def sample_listen():
            pass

        @router("target_b")
        def sample_router():
            pass

        self.assertTrue(getattr(sample_start, "_is_flow_start", False))
        self.assertEqual(getattr(sample_listen, "_flow_listen_target", None), "target_a")
        self.assertTrue(getattr(sample_router, "_is_flow_router", False))
        self.assertEqual(getattr(sample_router, "_flow_router_target", None), "target_b")

    def test_base_flow_execution(self):
        flow = DummySuccessFlow()
        result = flow.kickoff({"initial": "val"})

        self.assertEqual(result["flow_name"], "DummySuccessFlow")
        self.assertEqual(flow.state["initial"], "val")
        self.assertTrue(flow.state.get("step1"))
        self.assertTrue(flow.state.get("step2"))
        self.assertEqual(len(result["execution_log"]), 2)
        self.assertEqual(result["execution_log"][0]["step"], "step_one")
        self.assertEqual(result["execution_log"][1]["step"], "step_two")

    def test_base_flow_router(self):
        flow = DummyRouterFlow()
        result = flow.kickoff()

        self.assertEqual(flow.state.get("reached"), "B")
        log_steps = [entry["step"] for entry in result["execution_log"]]
        self.assertIn("step_start", log_steps)
        self.assertIn("route_start", log_steps)
        self.assertIn("step_b", log_steps)

    def test_base_flow_no_start_raises(self):
        flow = DummyNoStartFlow()
        with self.assertRaises(ValueError) as ctx:
            flow.kickoff()
        self.assertIn("No method decorated with @start found", str(ctx.exception))

    @patch.dict(
        "sys.modules",
        {
            "app.security.detector": MagicMock(detect_pii=MagicMock(return_value=[])),
            "app.security.secret_detector": MagicMock(detect_secrets=MagicMock(return_value=[])),
            "app.security.package_firewall": MagicMock(
                verify_code_dependencies=MagicMock(return_value={"is_safe": True})
            ),
            "app.security.sbom_generator": MagicMock(
                generate_cryptographic_sbom=MagicMock(
                    return_value={"serialNumber": "urn:uuid:1234", "status": "valid"}
                )
            ),
        },
    )
    def test_kavach_devops_flow_success(self):
        flow = KavachDevOpsFlow()
        result = flow.kickoff(
            {
                "prompt": "Clean safe prompt",
                "code": "import os",
                "repo_name": "test-repo",
            }
        )

        self.assertTrue(flow.state.get("is_safe"))
        self.assertTrue(flow.state.get("code_verified"))
        self.assertIn("cyclonedx_sbom", flow.state)
        self.assertEqual(result["final_state"]["cyclonedx_sbom"]["serialNumber"], "urn:uuid:1234")
        self.assertEqual(len(result["execution_log"]), 3)


if __name__ == "__main__":
    unittest.main()
