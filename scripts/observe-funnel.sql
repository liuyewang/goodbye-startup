WITH window AS (
 SELECT CAST(strftime('%s','2026-12-10T00:00:00Z') AS INTEGER)*1000 AS lo,
        CAST(strftime('%s','2026-12-11T00:00:00Z') AS INTEGER)*1000 AS hi
), started AS (
 SELECT DISTINCT run_id FROM operations, window
 WHERE status='succeeded' AND expected_version=0 AND created_at>=lo AND created_at<hi
), completed AS (
 SELECT DISTINCT run_id FROM operations, window
 WHERE status='succeeded' AND json_extract(state_json,'$.status')='completed'
 AND created_at>=lo AND created_at<hi
)
SELECT (SELECT COUNT(*) FROM started) AS retained_starts,
       (SELECT COUNT(*) FROM completed) AS retained_completions,
       NULL AS exports_unobserved;
