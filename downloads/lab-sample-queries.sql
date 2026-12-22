-- Dhruv Jain: sample queries from the SQL lab on my portfolio
-- Run them in DuckDB (or any SQL database) against the CSV files in lab-data.zip.
-- Load a table first, for example:  CREATE TABLE orders AS SELECT * FROM read_csv_auto('orders.csv');
-- Money from the UK dataset is converted to rupees at 118 per pound.

-- ======================================================================
-- Profitara
-- ======================================================================

-- Which discounts burn money?
-- At the deepest discounts the line items lose money. The shallow bands carry the profit.
-- Synthetic data, so it shows the method, not a real shop.
SELECT discount,
       COUNT(*)                                   AS line_items,
       ROUND(SUM(sales))                          AS sales,
       ROUND(SUM(profit))                         AS profit,
       ROUND(100 * SUM(profit) / SUM(sales), 1)   AS margin_pct
FROM orders
GROUP BY discount
ORDER BY discount;

-- Best and worst sub-categories
-- A window function ranks every sub-category by profit inside its own category.
WITH by_sub AS (
  SELECT category, sub_category,
         ROUND(SUM(profit)) AS profit,
         ROUND(100 * SUM(profit) / SUM(sales), 1) AS margin_pct
  FROM orders
  GROUP BY category, sub_category
)
SELECT category, sub_category, profit, margin_pct,
       RANK() OVER (PARTITION BY category ORDER BY profit DESC) AS rank_in_category
FROM by_sub
ORDER BY profit DESC;

-- Month-over-month sales growth
-- LAG() puts last month next to this month, so growth is one subtraction.
WITH monthly AS (
  SELECT STRFTIME(CAST(order_date AS DATE), '%Y-%m') AS month,
         ROUND(SUM(sales)) AS sales
  FROM orders
  GROUP BY 1
)
SELECT month, sales,
       LAG(sales) OVER (ORDER BY month) AS prev_month,
       ROUND(100.0 * (sales - LAG(sales) OVER (ORDER BY month))
             / LAG(sales) OVER (ORDER BY month), 1) AS growth_pct
FROM monthly
ORDER BY month
LIMIT 15;

-- Do the top 20% of customers bring 80% of sales?
-- Customers are split into five equal groups by spend. In this synthetic set the top group
-- brings well under 80%, which is itself a finding.
WITH spend AS (
  SELECT customer_id, SUM(sales) AS sales
  FROM orders
  GROUP BY customer_id
),
tiles AS (
  SELECT sales, NTILE(5) OVER (ORDER BY sales DESC) AS spend_group
  FROM spend
)
SELECT spend_group,
       COUNT(*) AS customers,
       ROUND(SUM(sales)) AS sales,
       ROUND(100 * SUM(sales) / SUM(SUM(sales)) OVER (), 1) AS share_pct
FROM tiles
GROUP BY spend_group
ORDER BY spend_group;

-- How many customers come back?
-- Counts customers by how many different orders they placed.
WITH per_customer AS (
  SELECT customer_id, COUNT(DISTINCT order_id) AS orders
  FROM orders
  GROUP BY customer_id
)
SELECT CASE WHEN orders >= 6 THEN '6 or more' ELSE CAST(orders AS VARCHAR) END AS orders_placed,
       COUNT(*) AS customers,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS share_pct
FROM per_customer
GROUP BY 1
ORDER BY MIN(orders);

-- Who brings the revenue?
-- Real public retail data, four K-Means segments. 702 Champions, about 16% of customers,
-- bring about 64% of revenue. Money from the UK dataset is converted to rupees at 118 per
-- pound.
SELECT segment_name, customers, revenue_share_pct,
       ROUND(revenue_inr / customers) AS revenue_per_customer_inr,
       recommended_action
FROM segments
ORDER BY revenue_share_pct DESC;

-- Does the churn model beat a simple rule?
-- Tested on future data. Logistic regression reaches an AUC of about 0.76, against about
-- 0.66 for the "no order for 90 days" rule. The constant baseline is left out because its
-- interval is degenerate.
SELECT model, roc_auc, auc_ci_lower, auc_ci_upper
FROM churn_models
WHERE model <> 'Prior Baseline'
ORDER BY roc_auc DESC;

-- Which win-back policy earns money?
-- A simulation, not a live campaign, costing 590 rupees per contact: choosing by expected
-- value netted money, random contact lost a little. Money from the UK dataset is converted
-- to rupees at 118 per pound.
SELECT policy, customers_contacted, campaign_cost_inr AS cost_inr,
       simulated_net_value_inr AS net_value_inr, churn_capture_pct
FROM win_back_policies
ORDER BY simulated_net_value_inr DESC;

-- Which forecast wins?
-- A plain 4-week average beat Holt-Winters and the random forest across the time-ordered
-- folds.
SELECT model,
       COUNT(*) AS folds,
       ROUND(AVG(mape), 1) AS avg_error_pct
FROM forecast_backtest
GROUP BY model
ORDER BY avg_error_pct;

-- ======================================================================
-- Naukri Saaf
-- ======================================================================

-- How many ads look like ghosts, by site?
-- Estimates from rule-based warning signs, not confirmed ghost ads. The three sites are
-- close, between 28% and 30%.
SELECT source,
       COUNT(*) AS listings,
       SUM(flagged_ghost) AS flagged,
       ROUND(100.0 * AVG(flagged_ghost), 1) AS flagged_pct
FROM listings
GROUP BY source
ORDER BY flagged_pct DESC;

-- Do older listings look more like ghosts?
-- Listings older than three months are flagged far more often. That is partly the rules at
-- work, because age is one of the signals. A good reminder to question your own labels.
SELECT CASE WHEN days_live < 8 THEN '1  under a week'
            WHEN days_live < 31 THEN '2  1 to 4 weeks'
            WHEN days_live < 91 THEN '3  1 to 3 months'
            ELSE '4  over 3 months' END AS listing_age,
       COUNT(*) AS listings,
       ROUND(100.0 * AVG(flagged_ghost), 1) AS flagged_pct
FROM listings
GROUP BY 1
ORDER BY 1;
