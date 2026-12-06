# Performance and reliability

## Browser measurement

One cold-context Chrome navigation on Windows used a 1280 × 720 viewport and the populated local production build. The API, disposable MongoDB and browser ran on the same workstation. The browser captured Navigation Timing, resource counts and `PerformanceObserver` entries. The [raw local measurement](evidence/performance.json) records the latest values.

| Home metric | Initial audit | Final audit |
| --- | ---: | ---: |
| Largest Contentful Paint | 1,320 ms | 788 ms |
| Cumulative Layout Shift | 0.1624 | 0.0066 |
| Requests, including the document | 33 | 30 |

Final DOMContentLoaded and load events occurred at 248.3 ms and 248.7 ms. The final sample clears the requested 2.5 s LCP and 0.10 CLS thresholds in this configuration. Font metric matching reduced the title reflow from swapping the fallback face. These are local lab observations from individual navigations. [Core Web Vitals reference](https://web.dev/articles/vitals)

## Local API read burst

The audit sent one bounded batch of nonmutating feed and search requests at each concurrency level. Database contents were synthetic. Other QA work shared the machine during this run, and the measurements varied across batches.

| Concurrent requests | Mean latency | p95 | Errors | Requests/s |
| ---: | ---: | ---: | ---: | ---: |
| 10 | 513 ms | 531 ms | 0 | 17.0 |
| 50 | 2,777 ms | 3,078 ms | 0 | 15.4 |
| 100 | 1,577 ms | 1,936 ms | 0 | 44.1 |

These results leave production capacity open. p95 latency exceeded one second at 50 and 100 in this run. Lighthouse category scores, INP field data, network-throttled mobile, cold starts, sustained writes, memory trends and production capacity were not measured.

## Reproduction

Run `npm run build`, then `npm exec -- playwright test --project=audit -g 'local browsing timing'`. The case writes `qa/evidence/performance.json`. See the [test cases](TEST_CASES.md) for environment setup.
