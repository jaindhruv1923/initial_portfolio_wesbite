import os
import sys
import unittest
from unittest.mock import MagicMock

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
KAVACH_BACKEND_APP = os.path.join(REPO_ROOT, "projects", "kavach", "01_KAVACH_Platform", "backend", "app")
if KAVACH_BACKEND_APP not in sys.path:
    sys.path.insert(0, KAVACH_BACKEND_APP)

from crew.tasks import CrewTask


class TestCrewTask(unittest.TestCase):
    def setUp(self):
        self.mock_agent = MagicMock()
        self.mock_agent.role = "SentinelAgent"
        self.mock_agent.execute_task.return_value = {"status": "success", "result": "clean"}

    def test_init(self):
        task = CrewTask(
            description="Analyze code for {repo}",
            expected_output="Analysis report",
            agent=self.mock_agent
        )
        self.assertEqual(task.description, "Analyze code for {repo}")
        self.assertEqual(task.expected_output, "Analysis report")
        self.assertEqual(task.agent, self.mock_agent)
        self.assertEqual(task.context, [])
        self.assertIsNone(task.output)

    def test_to_dict_before_execution(self):
        task = CrewTask(
            description="Test task",
            expected_output="Output",
            agent=self.mock_agent
        )
        dict_repr = task.to_dict()
        self.assertEqual(dict_repr, {
            "description": "Test task",
            "expected_output": "Output",
            "assigned_agent": "SentinelAgent",
            "has_output": False,
        })

    def test_execute_without_inputs_or_context(self):
        task = CrewTask(
            description="Run scan",
            expected_output="Scan result",
            agent=self.mock_agent
        )
        result = task.execute()
        self.mock_agent.execute_task.assert_called_once_with("Run scan", {})
        self.assertEqual(result, {"status": "success", "result": "clean"})
        self.assertEqual(task.output, {"status": "success", "result": "clean"})

    def test_to_dict_after_execution(self):
        task = CrewTask(
            description="Test task",
            expected_output="Output",
            agent=self.mock_agent
        )
        task.execute()
        dict_repr = task.to_dict()
        self.assertTrue(dict_repr["has_output"])

    def test_execute_with_inputs_formatting(self):
        task = CrewTask(
            description="Scan repository {repo} on branch {branch}",
            expected_output="Scan result",
            agent=self.mock_agent
        )
        inputs = {"repo": "kavach-app", "branch": "main"}
        task.execute(inputs)
        self.mock_agent.execute_task.assert_called_once_with(
            "Scan repository kavach-app on branch main", {}
        )

    def test_execute_with_context_tasks(self):
        prior_agent = MagicMock()
        prior_agent.role = "RetrieverAgent"
        prior_task = CrewTask(
            description="Fetch context",
            expected_output="Context data",
            agent=prior_agent
        )
        prior_task.output = {"data": "file_contents"}

        task = CrewTask(
            description="Analyze context",
            expected_output="Analysis",
            agent=self.mock_agent,
            context=[prior_task]
        )

        task.execute()
        expected_ctx = {"RetrieverAgent": {"data": "file_contents"}}
        self.mock_agent.execute_task.assert_called_once_with("Analyze context", expected_ctx)


if __name__ == "__main__":
    unittest.main()
