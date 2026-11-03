export const sample = {
  "schema": "cp.product-job.v1",
  "jobId": "example",
  "tenantId": "demo",
  "mode": "standalone",
  "sourceRefs": [
    {
      "id": "syntheticFixture",
      "sha256": "4d8486e49ace573fcdb9b008253e4ca9589ca8fd367c7f0daa481028844848ca"
    }
  ],
  "evidenceClass": "SYNTHETIC",
  "task": {
    "kind": "scenario",
    "inputs": [
      {
        "id": "quantity",
        "value": 3,
        "unit": "1",
        "min": 0,
        "max": 100
      },
      {
        "id": "price",
        "value": 10,
        "unit": "USD",
        "min": 0,
        "max": 1000
      }
    ],
    "nodes": [
      {
        "id": "total",
        "op": "multiply",
        "args": [
          "quantity",
          "price"
        ]
      }
    ],
    "outputs": [
      "total"
    ]
  }
};
