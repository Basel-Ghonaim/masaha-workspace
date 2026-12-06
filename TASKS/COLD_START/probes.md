# COLD_START — cold probes after #166 (the supervisor)

- 2026-12-06 11:59 +0200 `/api/v1/zz-cold-probe` ttfb=3.565180 code=404 (seen from here, connection included)
- 2026-12-06 11:59 +0200 `/api/v1/spaces` ttfb=0.627665 code=200 (seen from here, connection included)
- 2026-12-06 11:59 +0200 `/api/v1/zz-cold-probe` ttfb=0.450327 code=404 (seen from here, connection included)

**Probe 1 at 2026-12-06 11:59 +0200, from the log:**

- fh7nc-1796551147111-66a524735949: status 404, handler 1.415 s, edge to handler 1.782 s
- 454p2-1796551153109-df6c97e86d10: status 200, handler 0.193 s, edge to handler 0.158 s
- 5dc8s-1796551156219-ead877f904c8: status 404, handler 0.005 s, edge to handler 0.157 s

- 2026-12-06 13:00 +0200 `/api/v1/zz-cold-probe` ttfb=12.325449 code=500 (seen from here, connection included)
- 2026-12-06 13:00 +0200 `/api/v1/spaces` ttfb=5.902576 code=200 (seen from here, connection included)
- 2026-12-06 13:00 +0200 `/api/v1/zz-cold-probe` ttfb=0.365970 code=404 (seen from here, connection included)

**Probe 2 at 2026-12-06 13:00 +0200, from the log:**

- grdp4-1796554809049-50c8ae3a53b1: status 500, handler 10.248 s, edge to handler 1.704 s, errors: failed with status code 500 | Connection terminated due to connection timeout: Connection terminated unexpectedly
- hkmq9-1796554823798-227c398b8354: status 200, handler 5.584 s, edge to handler 0.031 s
- x9hsm-1796554832232-44e38058c157: status 404, handler 0.006 s, edge to handler 0.030 s

- 2026-12-06 14:01 +0200 `/api/v1/zz-cold-probe` ttfb=4.530416 code=404 (seen from here, connection included)
- 2026-12-06 14:01 +0200 `/api/v1/spaces` ttfb=0.935347 code=200 (seen from here, connection included)
- 2026-12-06 14:01 +0200 `/api/v1/zz-cold-probe` ttfb=0.440894 code=404 (seen from here, connection included)

**Probe 3 at 2026-12-06 14:01 +0200, from the log:**

- djj24-1796558480294-911f6818a9b7: status 404, handler 2.336 s, edge to handler 1.750 s
- 4zphg-1796558487233-7ddc7166f048: status 200, handler 0.590 s, edge to handler 0.035 s
- 9pdcx-1796558490654-8906648e8387: status 404, handler 0.006 s, edge to handler 0.175 s

