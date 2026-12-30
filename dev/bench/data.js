window.BENCHMARK_DATA = {
  "lastUpdate": 1798590036744,
  "repoUrl": "https://github.com/jonattanva/luna-form",
  "entries": {
    "Luna Form core benchmarks": [
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6720fe726252828cf8663d7d2c0f13c0b6102b73",
          "message": "Merge pull request #145 from jonattanva/claude/transform-typed-text\n\nfix(input): rewrite only what the user types, not the text it kept",
          "timestamp": "2026-11-09T14:02:09-05:00",
          "tree_id": "d1fd4ac967e91fe92ffef37f483c66140ba497a9",
          "url": "https://github.com/jonattanva/luna-form/commit/6720fe726252828cf8663d7d2c0f13c0b6102b73"
        },
        "date": 1794250972553,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002150936999999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006992447400000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011734390000000019,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002927272600000003,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00045861653999999986,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01741633448,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "8c184482692afe52c6a92fdb2a40a5bc1dcb9568",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-09T14:10:48-05:00",
          "tree_id": "da969ae11c857eb05fb5cbb2380039b7ae0b9ee2",
          "url": "https://github.com/jonattanva/luna-form/commit/8c184482692afe52c6a92fdb2a40a5bc1dcb9568"
        },
        "date": 1794251494407,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00029379955999999995,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00106098682,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00013329880000000004,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00039869151999999983,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005757477200000005,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.023195993159999997,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9debe8a58551b1350d9532472533550b74c2de79",
          "message": "Merge pull request #146 from jonattanva/claude/declared-list-rows\n\nfix(form): name the fields a list's rows leave out in withDeclaredFields",
          "timestamp": "2026-11-16T00:47:47-05:00",
          "tree_id": "3ce2f4b9da3410df83c884dbec0521182a178ae7",
          "url": "https://github.com/jonattanva/luna-form/commit/9debe8a58551b1350d9532472533550b74c2de79"
        },
        "date": 1794808109581,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002454866399999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008385651400000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011533770000000005,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00032449474000000007,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004822930399999996,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.016118375679999998,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a9930285de1c8591d36674c0adca373c80b24431",
          "message": "Merge pull request #147 from jonattanva/claude/agent-tools\n\nAgent tools: plan, phase 0 prototype and the tool schema",
          "timestamp": "2026-11-16T16:01:49-05:00",
          "tree_id": "1a389f9b69a854f97704d7d460c63db1b7a603c5",
          "url": "https://github.com/jonattanva/luna-form/commit/a9930285de1c8591d36674c0adca373c80b24431"
        },
        "date": 1794862955246,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00030239081999999996,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010738156800000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001338889000000006,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003948730999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006511818800000003,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.023601935560000002,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fa696793f02a51e02e56c940a509c05d18af1ec7",
          "message": "Merge pull request #148 from jonattanva/dependabot/npm_and_yarn/next-16.4.5\n\nbuild(deps): bump next from 16.4.3 to 16.4.5",
          "timestamp": "2026-11-17T15:37:49-05:00",
          "tree_id": "2c0d3d744f435c26d1a39e1137a72824cad89226",
          "url": "https://github.com/jonattanva/luna-form/commit/fa696793f02a51e02e56c940a509c05d18af1ec7"
        },
        "date": 1794947905287,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00026875380000000005,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0009584042800000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001594584400000002,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00035379040000000034,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005727024600000005,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.021426578139999996,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "38f28fece87d4a71180df783f79d1571cceff420",
          "message": "Merge pull request #149 from jonattanva/claude/agent-apply\n\nAgent tools: write a field from outside, and the four form tools",
          "timestamp": "2026-11-17T15:39:39-05:00",
          "tree_id": "e18a97805b8bb371e3a2b727d13037fb9f451575",
          "url": "https://github.com/jonattanva/luna-form/commit/38f28fece87d4a71180df783f79d1571cceff420"
        },
        "date": 1794948025074,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002683947599999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008314773000000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001243339599999996,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00034305345999999985,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004618110200000001,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0163645212,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8861e214b10c6bf7b517570c6aefc029686208cb",
          "message": "Merge pull request #150 from jonattanva/claude/agent-host\n\nAgent tools: the agent prop, the real host, WebMCP and callTool",
          "timestamp": "2026-11-17T15:42:23-05:00",
          "tree_id": "e657a0288fcfe1c79619fb232a1f6665c6dcf86e",
          "url": "https://github.com/jonattanva/luna-form/commit/8861e214b10c6bf7b517570c6aefc029686208cb"
        },
        "date": 1794948208463,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00033859148000000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010766548999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00013986928000000036,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.000433552380000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00057929712,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0224352851,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b9ac695cfede877ffa11f1387a4540d655c3d551",
          "message": "Merge pull request #151 from jonattanva/dependabot/npm_and_yarn/examples/with-next-vanilla/next-16.4.5\n\nbuild(deps): bump next from 16.4.3 to 16.4.5 in /examples/with-next-vanilla",
          "timestamp": "2026-11-17T15:56:35-05:00",
          "tree_id": "2e8741aad0316535f65df5795cb669f2961449f7",
          "url": "https://github.com/jonattanva/luna-form/commit/b9ac695cfede877ffa11f1387a4540d655c3d551"
        },
        "date": 1794949047821,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00021257321999999988,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006279563400000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0000984106399999996,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00021034626000000003,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00034827001999999994,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01302545302,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "113493c44c59138467a37ef6149d0fc285a445e2",
          "message": "Merge pull request #152 from jonattanva/dependabot/npm_and_yarn/examples/with-next-shadcn/next-16.4.5\n\nbuild(deps): bump next from 16.4.3 to 16.4.5 in /examples/with-next-shadcn",
          "timestamp": "2026-11-17T16:06:47-05:00",
          "tree_id": "e46272dcbbe145ca7818ecfdae1be93d3e6bcec4",
          "url": "https://github.com/jonattanva/luna-form/commit/113493c44c59138467a37ef6149d0fc285a445e2"
        },
        "date": 1794949647809,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0003067701999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0011047941999999995,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00020409672000000002,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0005241802799999994,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00074989868,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0245720035,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1b54bbc233c0cb0230d44afed0a79e39d982c1ef",
          "message": "Merge pull request #153 from jonattanva/claude/agent-leaf-paths\n\nAgent tools: write one field of one row by its route",
          "timestamp": "2026-11-17T16:17:33-05:00",
          "tree_id": "b3694408d0a8df6f393fe940a95a323e3614df67",
          "url": "https://github.com/jonattanva/luna-form/commit/1b54bbc233c0cb0230d44afed0a79e39d982c1ef"
        },
        "date": 1794950315370,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00027517042000000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008407295800000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00013093340000000012,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00034424908000000014,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005082711400000006,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01614848386,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "89e99599852b6a9ede8046ee994277ad371bcb84",
          "message": "Merge pull request #154 from jonattanva/claude/agent-custom-types\n\nAgent tools: custom type schemas, and the fill latency",
          "timestamp": "2026-11-17T20:50:07-05:00",
          "tree_id": "f1704a4d953831703a012c448de8be4b6e04de42",
          "url": "https://github.com/jonattanva/luna-form/commit/89e99599852b6a9ede8046ee994277ad371bcb84"
        },
        "date": 1794966647379,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00018347443999999996,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006707030400000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011807834000000014,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002264975999999996,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0003689508799999999,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01260948574,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "31a896fbf1da38170f2bea7ed971ffa7f42688a8",
          "message": "Merge pull request #155 from jonattanva/claude/agent-bundle\n\nAgent tools: load build, registration and submit on demand, and three bundle budgets",
          "timestamp": "2026-11-17T20:50:20-05:00",
          "tree_id": "01bf21fcfd0ec83dfc87d5ee70cac051aa3a8f12",
          "url": "https://github.com/jonattanva/luna-form/commit/31a896fbf1da38170f2bea7ed971ffa7f42688a8"
        },
        "date": 1794966667679,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002682726600000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008597397800000005,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001302007000000003,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00034626278000000015,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00045195143999999973,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01624793596,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "00fab0f66e87807ff1825a1f46900597c86c434c",
          "message": "Merge pull request #156 from jonattanva/claude/agent-e2e\n\nAgent tools: end-to-end coverage with real WebMCP, and the before and after measurement",
          "timestamp": "2026-11-17T21:45:28-05:00",
          "tree_id": "0c29f31308b28a5e62935178a57a0c44e12f2bcd",
          "url": "https://github.com/jonattanva/luna-form/commit/00fab0f66e87807ff1825a1f46900597c86c434c"
        },
        "date": 1794969967612,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00018598678000000007,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006091033399999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00008171303999999963,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00022864664000000004,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00035724877999999987,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.013016142960000003,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "85a1a32c77b0b6cba4c61fa18c6727b557fd74dc",
          "message": "Merge pull request #157 from jonattanva/claude/replayed-change-events\n\nMove the replayed change events out of InputBase into useReplayedChangeEvents",
          "timestamp": "2026-11-17T22:00:38-05:00",
          "tree_id": "9b993382ab653386aa94712442421f6c2a01d799",
          "url": "https://github.com/jonattanva/luna-form/commit/85a1a32c77b0b6cba4c61fa18c6727b557fd74dc"
        },
        "date": 1794970883070,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00025757431999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008446076599999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010643272000000024,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003295328999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005156474000000003,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01618586224,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "542c98c4a6d484c38ec50fad31672fc1f3d5af5e",
          "message": "Merge pull request #158 from jonattanva/claude/validation-messages\n\nValidation messages in the library's words and the form's language",
          "timestamp": "2026-11-17T22:49:26-05:00",
          "tree_id": "bf1b9fa1e09e0cbf3f5406a338173c79af12f889",
          "url": "https://github.com/jonattanva/luna-form/commit/542c98c4a6d484c38ec50fad31672fc1f3d5af5e"
        },
        "date": 1794973802578,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00016522690000000012,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006142542800000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00008603359999999952,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00024371111999999982,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00038147984000000006,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01240450922,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d43e7a7b6ebfdf529c4ea4e36f772c328e97410f",
          "message": "Merge pull request #159 from jonattanva/claude/reset-after-submit\n\nfix(react): start the form over on a store of its own after a successful submit",
          "timestamp": "2026-11-18T07:34:02-05:00",
          "tree_id": "dda39d9e7b4cfd4b9bea44f9c5aed99ffe3dee7c",
          "url": "https://github.com/jonattanva/luna-form/commit/d43e7a7b6ebfdf529c4ea4e36f772c328e97410f"
        },
        "date": 1795005304637,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002458810200000005,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00074219112,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00014118207999999982,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002965026,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004500890199999998,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0163754468,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8781a671c1bc2a83d5639a29b858f358bc942e82",
          "message": "Merge pull request #160 from jonattanva/claude/close-phase-1\n\ndocs(plan): close phase 1 with the acceptance criteria met and what moves on to phases 2 and 3",
          "timestamp": "2026-11-18T07:51:50-05:00",
          "tree_id": "fa59f31bc8e92b0366c7bcb79b78736a3504100e",
          "url": "https://github.com/jonattanva/luna-form/commit/8781a671c1bc2a83d5639a29b858f358bc942e82"
        },
        "date": 1795006339001,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00016473381999999986,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00059781452,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00008316840000000014,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00021663307999999972,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00031748663999999963,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.012638538579999999,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c1b658d8f5e3e111908f59563ea444536d5620e0",
          "message": "Merge pull request #161 from jonattanva/claude/settle-under-load\n\nfix(react): wait for the page to draw a field a fill reveals or unlocks",
          "timestamp": "2026-11-18T10:17:58-05:00",
          "tree_id": "2fe272317a4228ddfc0cd8820e8321469a5c6f60",
          "url": "https://github.com/jonattanva/luna-form/commit/c1b658d8f5e3e111908f59563ea444536d5620e0"
        },
        "date": 1795015143822,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00023092104000000006,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007548686200000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001004952800000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002821065599999997,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004304067400000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.015767972760000002,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "06152c6519556fed46e979489ba3cdf1603a6325",
          "message": "Merge pull request #162 from jonattanva/claude/bundle-margin\n\nci: raise the bundle budgets to 400 kB total and 33 kB gzip on the main path, with the figures they guard",
          "timestamp": "2026-11-18T11:30:40-05:00",
          "tree_id": "c28a27ab9ce43fa079e7778485455a64c168bb7f",
          "url": "https://github.com/jonattanva/luna-form/commit/06152c6519556fed46e979489ba3cdf1603a6325"
        },
        "date": 1795019481901,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00036410011999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0012497074399999996,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00013871360000000096,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00047488058000000024,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006556953199999998,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02615611704,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "58885efb7e5493accf77d6f66b63a0f850886c18",
          "message": "Merge pull request #163 from jonattanva/claude/submit-without-validation\n\nfix(react): end a submit that checks nothing the way any other ends",
          "timestamp": "2026-11-18T12:30:23-05:00",
          "tree_id": "f1323c0b2ac87b5886d47f654c43b34a865b0d8e",
          "url": "https://github.com/jonattanva/luna-form/commit/58885efb7e5493accf77d6f66b63a0f850886c18"
        },
        "date": 1795023068180,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00032873619999999957,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010671439999999995,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00014499811999999906,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00043450803999999947,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006097346800000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02406944788,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6e2ad9ef333415a404edb2d4d36bd6aedf80a956",
          "message": "Merge pull request #164 from jonattanva/claude/ci-playwright-image\n\nci: run the e2e tests in the Playwright image instead of installing browser packages on the runner",
          "timestamp": "2026-11-18T12:36:43-05:00",
          "tree_id": "b7df9a6263d9e01131e096d06d24995843372010",
          "url": "https://github.com/jonattanva/luna-form/commit/6e2ad9ef333415a404edb2d4d36bd6aedf80a956"
        },
        "date": 1795023428415,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002954416399999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006666965399999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00008628229999999973,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00022748587999999983,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0003766798,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01254814764,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "47892a8e0b32f3783fd278f08aa57692368a1273",
          "message": "Merge pull request #165 from jonattanva/claude/shorter-descriptions\n\nfeat(react): shorter tool descriptions that say whether the submit checks the values",
          "timestamp": "2026-11-18T13:29:22-05:00",
          "tree_id": "132927059073997a7c20fd3c025b5a2c0c58412d",
          "url": "https://github.com/jonattanva/luna-form/commit/47892a8e0b32f3783fd278f08aa57692368a1273"
        },
        "date": 1795026607053,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00029686666000000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010593842599999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00016215147999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00041448972000000025,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00060064166,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02327373648,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "784af7e18bd2ca99094b837783a5cce7fc49d0e1",
          "message": "Merge pull request #166 from jonattanva/claude/five-form-measurement\n\ndocs(plan): measure a page of five forms and answer when a grouped mode pays",
          "timestamp": "2026-11-18T13:29:32-05:00",
          "tree_id": "c26b123d4cde27b19b51e29dea20843c324808cf",
          "url": "https://github.com/jonattanva/luna-form/commit/784af7e18bd2ca99094b837783a5cce7fc49d0e1"
        },
        "date": 1795026621301,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00028471589999999993,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0009604315600000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00016196511999999984,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003765388399999995,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005278241000000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0217155084,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8b2903c76b3627c572f8a5b54a6fef5ea492be7d",
          "message": "Merge pull request #167 from jonattanva/claude/value-change-source\n\nfeat(react): tell onValueChange who made each change",
          "timestamp": "2026-11-18T14:52:28-05:00",
          "tree_id": "edef8f01212df52521c72320ef3ec88aeb55caf3",
          "url": "https://github.com/jonattanva/luna-form/commit/8b2903c76b3627c572f8a5b54a6fef5ea492be7d"
        },
        "date": 1795031608301,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00032715530000000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010724427799999995,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001713069799999994,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00040277063999999993,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005772067600000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02540831324,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f09e431a87f49bbb0d5a9311ae8dc673544e0e65",
          "message": "Merge pull request #168 from jonattanva/claude/agent-person-changed\n\nfeat(react): keep a fill from writing over what a person changed",
          "timestamp": "2026-11-18T16:37:19-05:00",
          "tree_id": "cdc15058f57c08dc8cb84b97e738ff20edeb8f20",
          "url": "https://github.com/jonattanva/luna-form/commit/f09e431a87f49bbb0d5a9311ae8dc673544e0e65"
        },
        "date": 1795037882859,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00020848768000000006,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007526810999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010282895999999994,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003038771200000002,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00047043560000000016,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01606388482,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e1691e4d672aaf5753757faf5faaba86bfaa0ce1",
          "message": "Merge pull request #169 from jonattanva/claude/agent-highlight\n\nfeat(react): show the person an agent at work on the form",
          "timestamp": "2026-11-18T16:45:11-05:00",
          "tree_id": "f61455b80484056f9c468c77aaa5c78aab2dd08b",
          "url": "https://github.com/jonattanva/luna-form/commit/e1691e4d672aaf5753757faf5faaba86bfaa0ce1"
        },
        "date": 1795038358456,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0003304718200000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00105367298,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00014241442000000005,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00040339390000000095,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006447574399999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.023800719239999997,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f42bbb646244dab0a3b5036209ba07a38aad9c07",
          "message": "Merge pull request #170 from jonattanva/claude/remote-options\n\nfeat(react): wait for the options a field fetches, and say what brings them",
          "timestamp": "2026-11-18T18:06:53-05:00",
          "tree_id": "6c2381b7d8e1bff353fd7d32d47705142494a5e6",
          "url": "https://github.com/jonattanva/luna-form/commit/f42bbb646244dab0a3b5036209ba07a38aad9c07"
        },
        "date": 1795043269957,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00027301916000000006,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008371807400000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011528546000000005,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003331978600000002,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004441709000000003,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.016629522620000003,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3e0681903bf69b2758ffb812edd4a9c3477e7051",
          "message": "Merge pull request #171 from jonattanva/claude/agent-call-log\n\nfeat(react): tell the host of every call an agent makes",
          "timestamp": "2026-11-18T19:51:27-05:00",
          "tree_id": "00c2ab1f283e668ff6f760d991db660b40dc2014",
          "url": "https://github.com/jonattanva/luna-form/commit/3e0681903bf69b2758ffb812edd4a9c3477e7051"
        },
        "date": 1795049533743,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002995783800000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010542601999999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00013682262000000038,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00040498343999999974,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006099931400000003,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02297108408,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "aaf6992e49e551a07c026b6c0d33d86b033df0d8",
          "message": "Merge pull request #172 from jonattanva/claude/authoring-tools\n\nfeat(editor): let an agent read, write and check the form the editor holds",
          "timestamp": "2026-11-19T12:33:25-05:00",
          "tree_id": "7acbac4382daf45535e373146d078367a3c8f5a9",
          "url": "https://github.com/jonattanva/luna-form/commit/aaf6992e49e551a07c026b6c0d33d86b033df0d8"
        },
        "date": 1795109649937,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00020308716000000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006795599799999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00008913411999999994,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00025745915999999966,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00037662548000000015,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.013235799179999999,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5d817faa5e000d33f2262b5b5dc0ba9406a4e1a0",
          "message": "Merge pull request #173 from jonattanva/claude/agent-fixed-list\n\nfix(react): keep the rows of a fixed list from an agent, and ask only for what the person gave",
          "timestamp": "2026-11-19T12:33:48-05:00",
          "tree_id": "1c420343342fb941199d1faba77247956bb4662b",
          "url": "https://github.com/jonattanva/luna-form/commit/5d817faa5e000d33f2262b5b5dc0ba9406a4e1a0"
        },
        "date": 1795109676377,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00045708808000000036,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00113426866,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00019735735999999976,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0004242780400000004,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006174387200000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.023755080480000003,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1df3fd47b44456d9bec1da51f129e978bc47d667",
          "message": "Merge pull request #174 from jonattanva/claude/editor-remote-patterns\n\nfix(core): read a source's URL for remotePatterns the way the fetcher calls it",
          "timestamp": "2026-11-19T12:54:20-05:00",
          "tree_id": "55bd70e726e2f628f20b21885d187beee8c5146a",
          "url": "https://github.com/jonattanva/luna-form/commit/1df3fd47b44456d9bec1da51f129e978bc47d667"
        },
        "date": 1795110906981,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00027176909999999965,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008341106400000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011292224000000033,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00032761210000000005,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005127316999999999,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0162085799,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "43dc86aa90f7dd2c31639953da55ef4923872131",
          "message": "Merge pull request #176 from jonattanva/claude/luna-form-command-restructure-8c9f7f\n\nAdd /audit and /test-audit commands with an in-repo findings registry, and their first runs",
          "timestamp": "2026-11-19T13:10:40-05:00",
          "tree_id": "995a959b0b75822828fa22b52c1923eda27f33f2",
          "url": "https://github.com/jonattanva/luna-form/commit/43dc86aa90f7dd2c31639953da55ef4923872131"
        },
        "date": 1795111876988,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0004271081600000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008626826800000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00015536786000000007,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003572497199999998,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005069428200000004,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.017259351000000003,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3496fc93adfbff5ddb9b0cb13fc592ce26a4bb01",
          "message": "Merge pull request #177 from jonattanva/claude/s-02-unused-exports\n\nStop exporting what nothing imports",
          "timestamp": "2026-11-19T13:20:20-05:00",
          "tree_id": "33aecb37d124cc83e38e434ec9bdd9b2a976f118",
          "url": "https://github.com/jonattanva/luna-form/commit/3496fc93adfbff5ddb9b0cb13fc592ce26a4bb01"
        },
        "date": 1795112460524,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002748956600000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008418512199999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001346564000000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00034787574000000006,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00048437347999999984,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01634702482,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "057920a52aba4069b5a67817f0f78a6560d60b0d",
          "message": "Merge pull request #175 from jonattanva/claude/schema-text-length\n\nfix(core): keep long host text out of what an agent reads first",
          "timestamp": "2026-11-19T13:31:18-05:00",
          "tree_id": "b725ecd406be5d8003fe87995298e64f8ca2f4b8",
          "url": "https://github.com/jonattanva/luna-form/commit/057920a52aba4069b5a67817f0f78a6560d60b0d"
        },
        "date": 1795113127524,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00022864304000000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007530527599999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010538739999999962,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002845076999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00042773513999999976,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.016063156439999997,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8fa8adf4ce6e2924e60b3bfe3ccd848717dffd21",
          "message": "Merge pull request #179 from jonattanva/claude/remove-preserve-values\n\nrefactor(react): remove the preserveValues option",
          "timestamp": "2026-11-19T13:39:22-05:00",
          "tree_id": "a8eb48c515a0930ca7e75d893f68e194c2504c36",
          "url": "https://github.com/jonattanva/luna-form/commit/8fa8adf4ce6e2924e60b3bfe3ccd848717dffd21"
        },
        "date": 1795113618719,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00026618082000000017,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008362718000000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00012394543999999996,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003338155599999999,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004536558199999996,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.016316967419999998,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c4db2d423db0013500e9d50fec2579034ef905f4",
          "message": "Merge pull request #178 from jonattanva/claude/bug-02-resolve-target\n\nfix(core): read a row-relative target's list name as text, not as a pattern",
          "timestamp": "2026-11-19T13:46:30-05:00",
          "tree_id": "03c0d8ce23b84cb372c7199c1b794f967e74cb28",
          "url": "https://github.com/jonattanva/luna-form/commit/c4db2d423db0013500e9d50fec2579034ef905f4"
        },
        "date": 1795114032999,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00024825372000000014,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008279493200000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00012784881999999983,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00032378267999999994,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004774823200000003,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01687471196,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8df8ac5250fcd33134f76ed5b2ef93d06c296651",
          "message": "Merge pull request #180 from jonattanva/claude/brave-boyd-aee2b6\n\nfix(react): move the focus to the first field with an error after a failed submit",
          "timestamp": "2026-11-19T13:47:07-05:00",
          "tree_id": "3f193e7ca5fa79eca88a08a65ee2c6f1ca2a6ae6",
          "url": "https://github.com/jonattanva/luna-form/commit/8df8ac5250fcd33134f76ed5b2ef93d06c296651"
        },
        "date": 1795114079434,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0003454740800000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0011138644399999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001562787400000002,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00044795619999999986,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006025481999999999,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02428180112,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b2a53eeb9576a0e978071709b7e3092961e42c72",
          "message": "Merge pull request #181 from jonattanva/claude/audit-registry-fixes\n\nRecord the fixes for S-02, BUG-02 and U-02 in the audit registry",
          "timestamp": "2026-11-19T13:58:15-05:00",
          "tree_id": "841cdc1eaa2af2fcbd943d06b58df40fe5ba58d3",
          "url": "https://github.com/jonattanva/luna-form/commit/b2a53eeb9576a0e978071709b7e3092961e42c72"
        },
        "date": 1795114738432,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002668293,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008271688799999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010604427999999985,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00035819391999999993,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004854224799999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01670362416,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "296cb52e23486a399d5fcbc44962c36dc26f1177",
          "message": "Merge pull request #182 from jonattanva/claude/raw-submit-failure\n\ntest(e2e): cover a submit that checks nothing and whose action fails",
          "timestamp": "2026-11-19T14:20:38-05:00",
          "tree_id": "a824fd74cbc1d348abce120ce9f590b47cdc8eaf",
          "url": "https://github.com/jonattanva/luna-form/commit/296cb52e23486a399d5fcbc44962c36dc26f1177"
        },
        "date": 1795116100200,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0003016179599999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010564805200000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00016271929999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0004437562800000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00056469022,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0236977326,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5b2663075d393e62a2cb79e53651aef37e29b045",
          "message": "Merge pull request #183 from jonattanva/claude/nice-gould-5736e0\n\nchore: add the Playwright MCP server and playwright-cli skill for agents",
          "timestamp": "2026-11-19T14:20:48-05:00",
          "tree_id": "888c6be825314f544c27c6dac88adc2973b3a315",
          "url": "https://github.com/jonattanva/luna-form/commit/5b2663075d393e62a2cb79e53651aef37e29b045"
        },
        "date": 1795116104867,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00025138153999999986,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007401210600000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00009966534000000024,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002887059799999997,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00043564711999999984,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.016121431519999996,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "65c4dd493b3831aa5dbdd68b1034b2a6c4dcd997",
          "message": "Merge pull request #184 from jonattanva/claude/audit-registry-merged\n\nMark BUG-02 and U-02 fixed in the audit registry",
          "timestamp": "2026-11-19T14:46:38-05:00",
          "tree_id": "ed43682626e14dc63dda221cab582c19021e56f5",
          "url": "https://github.com/jonattanva/luna-form/commit/65c4dd493b3831aa5dbdd68b1034b2a6c4dcd997"
        },
        "date": 1795117647312,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00026194615999999995,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00083286362,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001338764199999997,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00031854619999999954,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005067854800000003,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.018602447780000003,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "876f23e33b9139ce3c9d001a87ca9ed2e901025b",
          "message": "Merge pull request #185 from jonattanva/claude/notes-unchecked-submit\n\nfix(core): leave out of the agent schema the rules a submit that checks nothing skips",
          "timestamp": "2026-11-19T14:47:05-05:00",
          "tree_id": "223f7ca5005e9801cc9fcdc1768d9a4601bf1580",
          "url": "https://github.com/jonattanva/luna-form/commit/876f23e33b9139ce3c9d001a87ca9ed2e901025b"
        },
        "date": 1795117690995,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002030066400000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007353780799999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00013040412000000004,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00028126803999999994,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00054622322,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.016189084739999998,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1ba5ea61d00b1402aaf4deb32e2025c53e7558b8",
          "message": "Merge pull request #186 from jonattanva/claude/heuristic-bose-fe6153\n\ntest(audit): record the feature x level matrix and unit coverage map",
          "timestamp": "2026-11-19T15:00:34-05:00",
          "tree_id": "99e51b7dbedc459b0c344b8436f10c716eddfce1",
          "url": "https://github.com/jonattanva/luna-form/commit/1ba5ea61d00b1402aaf4deb32e2025c53e7558b8"
        },
        "date": 1795118489985,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002192022800000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007686416600000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010136775999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003038529999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00042205444,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.016488241279999996,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fbbd01508d414cee35cfcd3cb83593c585af4866",
          "message": "Merge pull request #188 from jonattanva/claude/busy-swanson-fe8379\n\ntest(e2e): submit a day typed in the date field's own format",
          "timestamp": "2026-11-19T15:14:22-05:00",
          "tree_id": "458031cf98a61e415889312a73079676af06f538",
          "url": "https://github.com/jonattanva/luna-form/commit/fbbd01508d414cee35cfcd3cb83593c585af4866"
        },
        "date": 1795119311462,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0003477781600000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0011183521999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00015288561999999957,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00040565620000000083,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005770179800000005,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0261519172,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9cfa7b186d23feb7b72a91f7636062d59940ad91",
          "message": "Merge pull request #187 from jonattanva/claude/trim-output-schemas\n\nrefactor(react): lighten the agent tools' output schemas",
          "timestamp": "2026-11-19T15:14:09-05:00",
          "tree_id": "189c4f5222daaedf4651170927e46ff22a65ff71",
          "url": "https://github.com/jonattanva/luna-form/commit/9cfa7b186d23feb7b72a91f7636062d59940ad91"
        },
        "date": 1795119311374,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002055008799999996,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007434818200000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00009976436000000035,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00029878325999999956,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00046616232000000024,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01619364572,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4ed25fe195404a2ab3a15a6d2462f3e37c4259cd",
          "message": "Merge pull request #189 from jonattanva/claude/measure-remount\n\ntest(perf): measure a 200-field form starting over after a submit",
          "timestamp": "2026-11-19T15:19:45-05:00",
          "tree_id": "96209f4a8bc64fa8218364ea7924096c39d89eab",
          "url": "https://github.com/jonattanva/luna-form/commit/4ed25fe195404a2ab3a15a6d2462f3e37c4259cd"
        },
        "date": 1795119610814,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002189846799999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007075444800000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00009165469999999971,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00022680755999999973,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0003531206000000003,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0129705332,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "afc8a061df65a09b88e7a71017577016cb9a7488",
          "message": "Merge pull request #190 from jonattanva/claude/youthful-carson-896dd3\n\nfix(editor): forward the form's ARIA attributes to the focused element",
          "timestamp": "2026-11-19T15:27:25-05:00",
          "tree_id": "8a7d38303d9162ec8f3f9f10fc0bee12be9ab541",
          "url": "https://github.com/jonattanva/luna-form/commit/afc8a061df65a09b88e7a71017577016cb9a7488"
        },
        "date": 1795120087777,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002445891,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008340601199999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00013105055999999992,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00031974069999999986,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004643642999999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01641344988,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e8ff36c3c40dfd5f0401fa3e38fe19de89336b4c",
          "message": "Merge pull request #191 from jonattanva/claude/audit-registry-dup01-u01\n\nMark DUP-01 and U-01 fixed in the audit registry",
          "timestamp": "2026-11-19T15:43:07-05:00",
          "tree_id": "9fdb68f9d963eca9bba61cdc3a1b018a3c0fbb95",
          "url": "https://github.com/jonattanva/luna-form/commit/e8ff36c3c40dfd5f0401fa3e38fe19de89336b4c"
        },
        "date": 1795121031346,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00018557445999999972,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006775670400000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00009955407999999978,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002551773600000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00039380578000000014,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.014828067340000002,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "19d92769d6ac55bff00fbc16b0adc7ef75e180e7",
          "message": "Merge pull request #193 from jonattanva/claude/row-scoped-rules\n\nfix(react): read a list row's requiredWhen, rules and custom in its own row",
          "timestamp": "2026-11-19T16:08:50-05:00",
          "tree_id": "42ea8d6f29624080227d05a6671ff5b96ccc992d",
          "url": "https://github.com/jonattanva/luna-form/commit/19d92769d6ac55bff00fbc16b0adc7ef75e180e7"
        },
        "date": 1795122566234,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0001692437799999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006314075600000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00009166696000000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00022978902000000005,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00034175731999999985,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.013771755739999999,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ab7071c2b892a99bea2a78b8589c480fc98282d5",
          "message": "Merge pull request #192 from jonattanva/claude/gracious-greider-2f6afe\n\nPin the shared source request and fix the locked remote select",
          "timestamp": "2026-11-19T16:24:54-05:00",
          "tree_id": "25e8a281a72df90f9864d7be803297aaa0a2b00f",
          "url": "https://github.com/jonattanva/luna-form/commit/ab7071c2b892a99bea2a78b8589c480fc98282d5"
        },
        "date": 1795123538666,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00027918813999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0009612754200000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00016479063999999994,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00041239582000000043,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005293786,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.021990854900000002,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0404f3afb5793e8add193e3819b1155fbcfee654",
          "message": "Merge pull request #194 from jonattanva/claude/check-row-rules\n\nfeat(core): tell a rule that names a field the form does not have",
          "timestamp": "2026-11-19T16:30:36-05:00",
          "tree_id": "816787fa759e60f1a85e5074c6bdf37864d8b84a",
          "url": "https://github.com/jonattanva/luna-form/commit/0404f3afb5793e8add193e3819b1155fbcfee654"
        },
        "date": 1795123883241,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00025504986000000034,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008359833199999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001063233600000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003185185799999999,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00044977499999999964,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01632228146,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fea86d4f841c4df6ecb3356d3f81f97280a040a1",
          "message": "Merge pull request #195 from jonattanva/claude/plan-security-done\n\ndocs(plan): mark the two security optionals done",
          "timestamp": "2026-11-19T16:42:16-05:00",
          "tree_id": "203ed65de6186ff2167371e4a2ada92fbf811842",
          "url": "https://github.com/jonattanva/luna-form/commit/fea86d4f841c4df6ecb3356d3f81f97280a040a1"
        },
        "date": 1795124584383,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0004025135999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0009383826000000005,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00014463678000000072,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003395352200000002,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004994453599999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01785049286,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "74bd258b4b880c801c0bd855e0407a5637ca3c34",
          "message": "Merge pull request #198 from jonattanva/claude/build-form-schema-lang\n\nfeat(core): validate on the server in the form's language",
          "timestamp": "2026-11-19T17:28:57-05:00",
          "tree_id": "8e0883f8348e57d35680d16e0b3c3b92eb0138a0",
          "url": "https://github.com/jonattanva/luna-form/commit/74bd258b4b880c801c0bd855e0407a5637ca3c34"
        },
        "date": 1795127376830,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002683005600000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008533749599999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011394659999999988,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00031974308000000005,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00045541264000000014,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.016249913740000003,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2a436e85b08a7b1809cdad4b52ac7774f4b7ce90",
          "message": "Merge pull request #199 from jonattanva/claude/ci-skip-docs-only\n\nci: skip checks on changes that only touch documentation",
          "timestamp": "2026-11-19T22:31:13-05:00",
          "tree_id": "9844399e9359269f5b8d911d2eff5d726ce3344c",
          "url": "https://github.com/jonattanva/luna-form/commit/2a436e85b08a7b1809cdad4b52ac7774f4b7ce90"
        },
        "date": 1795145512076,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00020418289999999957,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007628863799999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001015791200000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00030241966000000046,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004510457200000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01614745506,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "276089cf9735d5f30bd629dc892720234cfbfd47",
          "message": "Merge pull request #200 from jonattanva/claude/brave-poitras-d1ad5b\n\nci: run Firefox and WebKit e2e on next start in three shards",
          "timestamp": "2026-11-19T22:33:19-05:00",
          "tree_id": "1ad2ba5d8284cb0d6ca686965940907cf3191c84",
          "url": "https://github.com/jonattanva/luna-form/commit/276089cf9735d5f30bd629dc892720234cfbfd47"
        },
        "date": 1795145627073,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0003084453000000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0011468666599999994,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00017226701999999933,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003374569400000007,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00052012562,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01621077446,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3b79406ad0b926d407ce18866b470a5ce9611ba8",
          "message": "Merge pull request #201 from jonattanva/claude/hue-04-contains-operator\n\ntest(core): cover the contains operator (HUE-04)",
          "timestamp": "2026-11-20T08:44:16-05:00",
          "tree_id": "df88cebf250b26df10bab7684f1bdff05da7db3b",
          "url": "https://github.com/jonattanva/luna-form/commit/3b79406ad0b926d407ce18866b470a5ce9611ba8"
        },
        "date": 1795182288664,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00027504571999999937,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008407928800000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011268561999999974,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00039393766000000026,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004826467000000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0163716563,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "572eef11615899d32c86b039a5e6cbc299578357",
          "message": "Merge pull request #202 from jonattanva/claude/fix-hue-02-rules-assertions\n\ntest(schema): cover min, max, minItems, maxItems and the array and any forms of when",
          "timestamp": "2026-11-20T08:57:42-05:00",
          "tree_id": "e1064d43ef956db4f77913c644d334f03a503b8d",
          "url": "https://github.com/jonattanva/luna-form/commit/572eef11615899d32c86b039a5e6cbc299578357"
        },
        "date": 1795183103777,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00028434514000000034,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0009528042400000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00017113653999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003732624599999997,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005598975199999995,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02209588412,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4acc12b2ead5f29bf5abf5aab69ea4553c2890b7",
          "message": "Merge pull request #203 from jonattanva/claude/bug-01-encode-source-url\n\nfix(core): encode values interpolated into a source url",
          "timestamp": "2026-11-20T09:14:22-05:00",
          "tree_id": "d7e8a444a04b8c552b5e34b0d4c4f7596076056d",
          "url": "https://github.com/jonattanva/luna-form/commit/4acc12b2ead5f29bf5abf5aab69ea4553c2890b7"
        },
        "date": 1795184102691,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0001986934199999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006459371800000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00009001592000000017,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002532169399999998,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00035598156000000015,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.013619472700000001,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "524082d5ac40bd2eb1d5e4a897d7258dc4fd04d6",
          "message": "Merge pull request #204 from jonattanva/claude/fix-hue-03-remote-failures\n\ntest(source): cover a remote source that answers an error, fails on the network or holds no array",
          "timestamp": "2026-11-20T09:25:31-05:00",
          "tree_id": "c2e88b407122880f362086a929ed02474d62e9d1",
          "url": "https://github.com/jonattanva/luna-form/commit/524082d5ac40bd2eb1d5e4a897d7258dc4fd04d6"
        },
        "date": 1795184771527,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0005784075999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00107179324,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001655873399999996,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00041035062000000037,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005914543400000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02408109328,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fc6bd1021edc0635ba05ea5b73c29f3f5bac77de",
          "message": "Merge pull request #205 from jonattanva/claude/fix-sec-01-description-value-link\n\nfix(react): read description links from the template, not from interpolated values",
          "timestamp": "2026-11-20T09:41:01-05:00",
          "tree_id": "c50a3663484ff47fbd5039d8cb6a11657032a207",
          "url": "https://github.com/jonattanva/luna-form/commit/fc6bd1021edc0635ba05ea5b73c29f3f5bac77de"
        },
        "date": 1795185699521,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0001652060399999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006025431199999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00007922929999999952,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00021421940000000006,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0003578419600000001,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.012568807379999998,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e82a764b962fe073b2d610b567fa50f17046fff9",
          "message": "Merge pull request #206 from jonattanva/claude/s-01-knip-prettier-ci\n\nci: run knip and prettier in the lint job, with knip independent of the build",
          "timestamp": "2026-11-20T09:41:12-05:00",
          "tree_id": "12a40d5455618a2c2b2b4466d3baba01e6ec5dae",
          "url": "https://github.com/jonattanva/luna-form/commit/e82a764b962fe073b2d610b567fa50f17046fff9"
        },
        "date": 1795185723889,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00040692002000000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0018487790400000005,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001831221800000003,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00040322889999999916,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006472808599999996,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.023238614579999997,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "72d50a8db9153f2b93071cdd07304c39e8d1ac42",
          "message": "Merge pull request #207 from jonattanva/claude/turbo-cache-skip-next-dev\n\nbuild(editor): keep the dev server's .next/dev out of the turbo cache",
          "timestamp": "2026-11-20T19:57:45-05:00",
          "tree_id": "4f898058485e9f88b0256f4b572ea5c85e3d40e5",
          "url": "https://github.com/jonattanva/luna-form/commit/72d50a8db9153f2b93071cdd07304c39e8d1ac42"
        },
        "date": 1795222707734,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00025336986000000023,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008463856799999996,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010508362000000034,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00032837437999999966,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00051232214,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01649473844,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b9084b76f47aa1673c62cc7afda5b49f323e506d",
          "message": "Merge pull request #208 from jonattanva/claude/fix-hue-01-inherited-member-guard\n\ntest(core): cover an inherited member in the middle of a dotted path",
          "timestamp": "2026-11-20T19:58:02-05:00",
          "tree_id": "9b8538ee4c531092ae797e2cb86fbddb4c15309a",
          "url": "https://github.com/jonattanva/luna-form/commit/b9084b76f47aa1673c62cc7afda5b49f323e506d"
        },
        "date": 1795222720896,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00019391327999999987,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006319267600000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010013147999999944,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002449572799999999,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00035829782000000024,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01543247848,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "00a31829df9d39f574d3c17c08e33b337729502d",
          "message": "Merge pull request #209 from jonattanva/claude/fix-flk-01-definition-ready\n\nfix(editor): render the preview's form only once the definition is read",
          "timestamp": "2026-11-21T23:30:59-05:00",
          "tree_id": "943041d98ddd577cc60ddd0cbb21c9985e9e0c81",
          "url": "https://github.com/jonattanva/luna-form/commit/00a31829df9d39f574d3c17c08e33b337729502d"
        },
        "date": 1795321907567,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0003206392199999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00108564116,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00017993065999999999,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00046175371999999926,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006413940400000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02359913148,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f499fd37a898716ac95a96f1c24ec562ce9fbc39",
          "message": "Merge pull request #211 from jonattanva/claude/fix-gua-01-flaky-summary\n\nci(e2e): list flaky cases in the e2e-report summary (GUA-01)",
          "timestamp": "2026-11-22T00:31:59-05:00",
          "tree_id": "13b8e59d07ec3a1b74279757be99d9e1c20688df",
          "url": "https://github.com/jonattanva/luna-form/commit/f499fd37a898716ac95a96f1c24ec562ce9fbc39"
        },
        "date": 1795325548089,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00032388930000000016,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0012201211399999994,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001929829600000005,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0004455315999999993,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006396785,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02440144736,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "19b8f71c03e3689240c9ed5fe20a555a112797a6",
          "message": "Merge pull request #213 from jonattanva/claude/audit-2026-11-22\n\ndocs(audit): record the second library audit and BUG-04",
          "timestamp": "2026-11-23T07:22:52-05:00",
          "tree_id": "ef0b08680ba59f36a88fe9ac4a033fea0325d142",
          "url": "https://github.com/jonattanva/luna-form/commit/19b8f71c03e3689240c9ed5fe20a555a112797a6"
        },
        "date": 1795436610930,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00031596097999999983,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010489046199999995,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00016000255999999922,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003977503999999999,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005993003999999996,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.023671841640000003,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "722a7f8df5ce0f1877d0a0927d96952f13c25be2",
          "message": "Merge pull request #214 from jonattanva/claude/bug-04-dot-segment-f17ab0\n\nfix(core): hold a source request when a value makes a dot segment",
          "timestamp": "2026-11-23T07:39:39-05:00",
          "tree_id": "34e6a9802524ed1abcd64f53df9081f221873c39",
          "url": "https://github.com/jonattanva/luna-form/commit/722a7f8df5ce0f1877d0a0927d96952f13c25be2"
        },
        "date": 1795437625451,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002486643200000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008347216400000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011382885999999985,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003455638799999997,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00047166521999999984,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01645114022,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "1c4f52bbd9e0ed83871572ea2c90bc44a1b35846",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-23T07:59:40-05:00",
          "tree_id": "8210e0460c24bd6651f1a3e921d85c4afb8ed667",
          "url": "https://github.com/jonattanva/luna-form/commit/1c4f52bbd9e0ed83871572ea2c90bc44a1b35846"
        },
        "date": 1795438816016,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00016971711999999996,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006364451400000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00009968360000000018,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00022108150000000023,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0003118094600000001,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.014029580080000001,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c6c56f3536885eabd87b29ddfb2ee2aa4260b09c",
          "message": "Merge pull request #216 from jonattanva/claude/declared-hidden-rules\n\nfix(react): tell a host's echo from a host change by the store, not the render",
          "timestamp": "2026-11-23T12:58:44-05:00",
          "tree_id": "1e5b79ef005c56c61d34cc3ce038979908758a12",
          "url": "https://github.com/jonattanva/luna-form/commit/c6c56f3536885eabd87b29ddfb2ee2aa4260b09c"
        },
        "date": 1795456770695,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00030219655999999984,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0009441075799999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00013268355999999983,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00035744387999999956,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005103970000000004,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02129872488,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "af885310482e8d131f7ad11431e13251033a6bb6",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-23T13:29:27-05:00",
          "tree_id": "7a64f6b1ff23a4de2851576ea73bdfa413e91b75",
          "url": "https://github.com/jonattanva/luna-form/commit/af885310482e8d131f7ad11431e13251033a6bb6"
        },
        "date": 1795458632974,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00020683842000000026,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007542366400000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00012042430000000025,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003035486400000002,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004482994400000001,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01624525262,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "db43c0b1bbf1c587f35f290dc93ed6d9f94d02a6",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-23T14:58:06-05:00",
          "tree_id": "5f5ec216545e834eefd7c4ff497fa532d07be98f",
          "url": "https://github.com/jonattanva/luna-form/commit/db43c0b1bbf1c587f35f290dc93ed6d9f94d02a6"
        },
        "date": 1795463937138,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00024260958000000017,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008379572799999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001062621200000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003354594800000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00046913951999999996,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01718727536,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "12d9df00df48e5390bf9e156665d477fac065ce4",
          "message": "Merge pull request #217 from jonattanva/claude/agent-tools-integration\n\nAgent tools: clearer notes and descriptions, agent.target, and positional row names",
          "timestamp": "2026-11-26T19:52:37-05:00",
          "tree_id": "a45f04abbc19fe0b345b07b2a3a463a622b8ec43",
          "url": "https://github.com/jonattanva/luna-form/commit/12d9df00df48e5390bf9e156665d477fac065ce4"
        },
        "date": 1795740798578,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00027249964000000036,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008248331400000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00012600750000000004,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00032151654000000005,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004612188600000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01688750608,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "858898d0a4d3e7a017b518049e3b5684548f2cdb",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-26T20:01:39-05:00",
          "tree_id": "1d11b4af7987e5024872e3798963d7746fd24613",
          "url": "https://github.com/jonattanva/luna-form/commit/858898d0a4d3e7a017b518049e3b5684548f2cdb"
        },
        "date": 1795741348581,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0005441802000000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010580352,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00014321128000000045,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0004055570799999998,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006616101800000001,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02366929394,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a3bf8b43967c13187d0acef579562db9ff00959e",
          "message": "Merge pull request #218 from jonattanva/claude/luna-form-cross-field-validation-456691\n\nfix(core): run cross-field rules when another field fails its own type",
          "timestamp": "2026-11-30T09:50:47-05:00",
          "tree_id": "2e0649f7f520ad9b5c0603588402d71644e8b737",
          "url": "https://github.com/jonattanva/luna-form/commit/a3bf8b43967c13187d0acef579562db9ff00959e"
        },
        "date": 1796050291673,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00026620292000000006,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008318763200000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011150300000000016,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003311870799999997,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004649310199999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01630271252,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "15a2a8183961957b0346c5f511c605e3a79f584d",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-30T11:55:20-05:00",
          "tree_id": "0e15ec07e12cb90b79db7b43fb9b4625d27eb989",
          "url": "https://github.com/jonattanva/luna-form/commit/15a2a8183961957b0346c5f511c605e3a79f584d"
        },
        "date": 1796057757982,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002043690799999996,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00072555838,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00009400570000000016,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00036150644,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004322769999999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.014130812660000002,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6162ef82bb76973865b9c93f51c741b32173e715",
          "message": "Merge pull request #220 from jonattanva/dependabot/npm_and_yarn/minimatch-11.0.10\n\nbuild(deps): bump minimatch from 11.0.9 to 11.0.10",
          "timestamp": "2026-12-07T22:06:28-05:00",
          "tree_id": "94c8c451e66d2e21bbb0e4e92f037f5e61a1be77",
          "url": "https://github.com/jonattanva/luna-form/commit/6162ef82bb76973865b9c93f51c741b32173e715"
        },
        "date": 1796699238611,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002846242599999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007492815400000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00009651422000000025,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002997359999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004376504600000004,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01631354454,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "44318ff5a0073109496259405841eac23a58436c",
          "message": "Merge pull request #221 from jonattanva/claude/luna-form-keepvalue-state-24039d\n\nfix(react): keep the state of a field that keeps its value through a hide",
          "timestamp": "2026-12-07T22:08:16-05:00",
          "tree_id": "65c8a7e13fe155075b374fc35ec4619f722d3cd5",
          "url": "https://github.com/jonattanva/luna-form/commit/44318ff5a0073109496259405841eac23a58436c"
        },
        "date": 1796699337647,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00026923035999999967,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008283350999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010674272000000031,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00033647289999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00045335728000000017,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01651946684,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "98c10b528c1d8ec3bb9580d0c3d687559ea7ab13",
          "message": "Merge pull request #223 from jonattanva/dependabot/npm_and_yarn/cross-spawn-7.1.2\n\nbuild(deps): bump cross-spawn from 7.0.6 to 7.1.2",
          "timestamp": "2026-12-07T23:58:31-05:00",
          "tree_id": "e337790b7f450ff0601ea3f93de9408da3c5df82",
          "url": "https://github.com/jonattanva/luna-form/commit/98c10b528c1d8ec3bb9580d0c3d687559ea7ab13"
        },
        "date": 1796705949577,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002480460599999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008352400999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011110788000000013,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003224749800000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004534197999999998,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01640602682,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "02fbd77e89b134a85b8d386b3cf94970730dc146",
          "message": "Merge pull request #222 from jonattanva/claude/zealous-ardinghelli-4af803\n\nfix(react): pass over a late echo of a value the field already moved past",
          "timestamp": "2026-12-08T00:12:32-05:00",
          "tree_id": "0ba90f7ea8d3aea81a3807ac2118419c6e70ebfa",
          "url": "https://github.com/jonattanva/luna-form/commit/02fbd77e89b134a85b8d386b3cf94970730dc146"
        },
        "date": 1796706791151,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00018572271999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00060772582,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00008565899999999999,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00022291120000000035,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0003004425399999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.013031128840000001,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "ef2adfd6062d609f1576798e3854736e10a264f8",
          "message": "upgrade dependencies",
          "timestamp": "2026-12-08T00:18:57-05:00",
          "tree_id": "e46553b45ac44b12a581bf20a3c0de22b9375ca7",
          "url": "https://github.com/jonattanva/luna-form/commit/ef2adfd6062d609f1576798e3854736e10a264f8"
        },
        "date": 1796707174406,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00017572712000000023,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006443237199999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010313901999999984,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00023496139999999968,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0003266706799999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01323705598,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd816abf8a33e2f2baaaec1db5c843b648112456",
          "message": "Merge pull request #224 from jonattanva/claude/list-follows-host\n\nfix(react): follow the row count a controlled host hands a list",
          "timestamp": "2026-12-17T15:45:18-05:00",
          "tree_id": "df02974b733208ae2b1a3777564e640438fa875b",
          "url": "https://github.com/jonattanva/luna-form/commit/fd816abf8a33e2f2baaaec1db5c843b648112456"
        },
        "date": 1797540369861,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0003151855800000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010746358400000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00014470214000000055,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0004013859400000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006358732799999995,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02589768084,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "eedd50cd4e35f6532046e82f29764ddbff790955",
          "message": "upgrade dependencies",
          "timestamp": "2026-12-17T15:46:07-05:00",
          "tree_id": "e1b1b2b45257badf29b132d14263c17b43eba057",
          "url": "https://github.com/jonattanva/luna-form/commit/eedd50cd4e35f6532046e82f29764ddbff790955"
        },
        "date": 1797540423518,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002416122999999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008277559000000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011058412000000033,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00033715817999999955,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004490534200000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01608636274,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fa324b75f3d823befae28b42479f59b3f6591648",
          "message": "Merge pull request #228 from jonattanva/claude/flk-editor-text\n\ntest(e2e): match form text exactly, not the code editor's JSON",
          "timestamp": "2026-12-18T23:53:45-05:00",
          "tree_id": "f9f9f660e01f9abcc96fdad342182b15c21b0241",
          "url": "https://github.com/jonattanva/luna-form/commit/fa324b75f3d823befae28b42479f59b3f6591648"
        },
        "date": 1797656062466,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.000279182219999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0009688468599999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00013635526000000027,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003658149199999991,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005650077599999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.021717009279999998,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0fdb652c4a11396a75d776303211c6ff0ba19a45",
          "message": "Merge pull request #231 from jonattanva/claude/shared-button\n\nrefactor(react): draw every form button from one shared Button",
          "timestamp": "2026-12-18T23:55:24-05:00",
          "tree_id": "5f71ccd94e821750b83d92e304e254324b638b1f",
          "url": "https://github.com/jonattanva/luna-form/commit/0fdb652c4a11396a75d776303211c6ff0ba19a45"
        },
        "date": 1797656161969,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002633521200000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008329702600000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001242410799999999,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00037124037999999984,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005057275600000002,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.013589632340000001,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a98f409a0df58ecf589c88f7b37f85534fcf656d",
          "message": "Merge pull request #226 from jonattanva/claude/value-change-cause\n\nfeat(react): say what set off a write a change event makes",
          "timestamp": "2026-12-19T00:54:55-05:00",
          "tree_id": "dc8066b55fd2aa09db6a1613d3f12c32271bb3de",
          "url": "https://github.com/jonattanva/luna-form/commit/a98f409a0df58ecf589c88f7b37f85534fcf656d"
        },
        "date": 1797659743204,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002325887399999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007511522000000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011648406000000023,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00030446564000000023,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00044185771999999927,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01667570186,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b48d48dbec6baf72bafe6603a07a7c01ecc1e6b5",
          "message": "Merge pull request #225 from jonattanva/claude/rule-write-target-rules\n\nfix(react): run the rules of a field a value rule writes, every time",
          "timestamp": "2026-12-19T01:18:24-05:00",
          "tree_id": "cb0a89a6c8e5e93493fd80ce708960aef69a08d7",
          "url": "https://github.com/jonattanva/luna-form/commit/b48d48dbec6baf72bafe6603a07a7c01ecc1e6b5"
        },
        "date": 1797661156441,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00025021284000000037,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00083502456,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010582824000000017,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003377479400000004,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004605794000000003,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0160582993,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1c644dae7250d43186be8318bcd3eff72104f3df",
          "message": "Merge pull request #229 from jonattanva/claude/keep-stored-empty-target\n\nfix(react): keep an emptied target empty on opening and run a typed change when its field leaves",
          "timestamp": "2026-12-19T11:14:09-05:00",
          "tree_id": "20b514afce40fb11552544bc0ed8c7e2904f2c14",
          "url": "https://github.com/jonattanva/luna-form/commit/1c644dae7250d43186be8318bcd3eff72104f3df"
        },
        "date": 1797696899094,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0003130550199999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010485715200000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00021654605999999943,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0004395860400000004,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005852513799999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.02331682678,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7a56a02374168c74ddf38fd5d1edbafaf0693fb6",
          "message": "Merge pull request #227 from jonattanva/claude/uncontrolled-rows-transient\n\nfix(react): keep rule-given row values over the default and leave transient controls out of the submit",
          "timestamp": "2026-12-19T12:02:16-05:00",
          "tree_id": "7cb79f91f79355afee0fa059b6de7b815ff322e3",
          "url": "https://github.com/jonattanva/luna-form/commit/7a56a02374168c74ddf38fd5d1edbafaf0693fb6"
        },
        "date": 1797699787422,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00021752251999999998,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00079984192,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00010492053999999996,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00027422401999999975,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00044326085999999977,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.016698562240000003,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e036a4141fc9402625707532c5f4d03a4aef62a9",
          "message": "Merge pull request #230 from jonattanva/claude/list-render-keystroke\n\nperf(react): leave a list alone on a keystroke a controlled host hands back",
          "timestamp": "2026-12-19T14:07:13-05:00",
          "tree_id": "fc921c4328bcc6987c950492728f22aa1ffa815e",
          "url": "https://github.com/jonattanva/luna-form/commit/e036a4141fc9402625707532c5f4d03a4aef62a9"
        },
        "date": 1797707282779,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00028485104000000036,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0009997600999999997,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00016969483999999967,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00043632404000000063,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006437002600000006,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.022150597640000002,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3c1015785dc4b561fc1ded2aa8b849fc8249ed19",
          "message": "Merge pull request #232 from jonattanva/claude/host-entry-dispatch\n\nperf(react): set only the host entries a write changed",
          "timestamp": "2026-12-19T14:40:35-05:00",
          "tree_id": "0a2a668232887690fc9f0a6be5376b8862711ad7",
          "url": "https://github.com/jonattanva/luna-form/commit/3c1015785dc4b561fc1ded2aa8b849fc8249ed19"
        },
        "date": 1797709295516,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002750573800000001,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010706461599999995,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001829674799999998,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00038438943999999993,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005240928599999995,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.022527027619999997,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3044e8eff9ddc0ff6fd1968437fdd501ccd3536f",
          "message": "Merge pull request #233 from jonattanva/claude/value-entry-dispatch\n\nperf(react): set only the value entries a write changed",
          "timestamp": "2026-12-19T14:59:56-05:00",
          "tree_id": "05c92c0e4c1d724508d6c452e9200ffc7d761be1",
          "url": "https://github.com/jonattanva/luna-form/commit/3044e8eff9ddc0ff6fd1968437fdd501ccd3536f"
        },
        "date": 1797710445404,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00024620374000000026,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008342661600000003,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011369021999999972,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00034107813999999963,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004590518599999996,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.015915814959999997,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9e2b3d03f3e9c2c9d9ce586e0fc4b41c2f1cb03e",
          "message": "Merge pull request #234 from jonattanva/claude/live-row-entries\n\nperf(react): read only the fields a row's preview conditions name",
          "timestamp": "2026-12-19T23:01:12-05:00",
          "tree_id": "66657826ccca3ce7dca8b487dde96c06c9cdaa68",
          "url": "https://github.com/jonattanva/luna-form/commit/9e2b3d03f3e9c2c9d9ce586e0fc4b41c2f1cb03e"
        },
        "date": 1797739324057,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002347672600000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008108889999999996,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011835919999999987,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003264894800000002,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005197871999999995,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.018350137399999997,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "9623c9336439fe13f4e672b6108d00da59ea5e98",
          "message": "upgrade dependencies",
          "timestamp": "2026-12-19T23:33:43-05:00",
          "tree_id": "df505d3b199ac04b9e401d5bf5c8dca5f056a1ac",
          "url": "https://github.com/jonattanva/luna-form/commit/9623c9336439fe13f4e672b6108d00da59ea5e98"
        },
        "date": 1797741269047,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002218445200000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0007595836600000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001240858000000003,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00028970006000000013,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00048557140000000004,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01682542998,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "15487d4eb565738c92dd990c26a33de042150880",
          "message": "Merge pull request #235 from jonattanva/claude/declared-key-never-stored\n\nfix(react): fill a target on opening when the host names it as undefined",
          "timestamp": "2026-12-20T01:08:34-05:00",
          "tree_id": "59937922b8cd2e8eb5cc6027582dc17a024c1071",
          "url": "https://github.com/jonattanva/luna-form/commit/15487d4eb565738c92dd990c26a33de042150880"
        },
        "date": 1797746961318,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002489720600000004,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0008234591399999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011490778000000034,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003352392800000001,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004536767199999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.015899214980000003,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "0ebc930bcce072bd103a75497b7acfbeea9a927b",
          "message": "upgrade dependencies",
          "timestamp": "2026-12-20T11:44:01-05:00",
          "tree_id": "63ffe9aab8cf999d4436ae6f84fb1a96af9b4cc5",
          "url": "https://github.com/jonattanva/luna-form/commit/0ebc930bcce072bd103a75497b7acfbeea9a927b"
        },
        "date": 1797785100312,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00031968056000000045,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00074350616,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011581561999999962,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00028044947999999976,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0004425520599999999,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.0161831684,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "26426d1b5b6e729864a94bb7d89719aa43a77dfb",
          "message": "Merge pull request #236 from jonattanva/claude/emptied-default\n\nfix(react): keep what a person deletes deleted",
          "timestamp": "2026-12-28T17:25:41-05:00",
          "tree_id": "16dfa49e47b0666dfb14c91247ce02882aad0a12",
          "url": "https://github.com/jonattanva/luna-form/commit/26426d1b5b6e729864a94bb7d89719aa43a77dfb"
        },
        "date": 1798496794332,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00030266253999999945,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010432569600000005,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00016799353999999995,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0003959737999999993,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005916892400000006,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.023707431720000005,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "67c91cf2b6c80aad97ec4eedd2ae03b7d5d497e3",
          "message": "Merge pull request #237 from jonattanva/claude/host-value-first-render\n\nfix(react): show the host's value from the first render",
          "timestamp": "2026-12-29T01:04:21-05:00",
          "tree_id": "0a08a16f04551dbcf239a5be65af405231c0e2ed",
          "url": "https://github.com/jonattanva/luna-form/commit/67c91cf2b6c80aad97ec4eedd2ae03b7d5d497e3"
        },
        "date": 1798524328184,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00021496128,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.00073895762,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00011704385999999999,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00029361422,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00046351762000000006,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.015859922400000004,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9402625e4158f5580ac44f41d24e9e970629e25b",
          "message": "Merge pull request #238 from jonattanva/claude/open-as-saved\n\nfix(react): open a form the way it was saved",
          "timestamp": "2026-12-29T15:10:12-05:00",
          "tree_id": "79a9d9580877ca87c91fb8cb666b38e7c7b1046e",
          "url": "https://github.com/jonattanva/luna-form/commit/9402625e4158f5580ac44f41d24e9e970629e25b"
        },
        "date": 1798575058217,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.00017356149999999985,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0006235114999999996,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00008617893999999978,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0002257086000000004,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.00037694240000000036,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.01296084566,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "be8f78f2c8723b4f81eee83260dfb43f730520f0",
          "message": "Merge pull request #239 from jonattanva/claude/typed-before-ready\n\nfix(react): keep what is done in a form as it opens",
          "timestamp": "2026-12-29T18:46:19-05:00",
          "tree_id": "b5ebfbda76312d835a4cccb0fe39d608fd9a0f2b",
          "url": "https://github.com/jonattanva/luna-form/commit/be8f78f2c8723b4f81eee83260dfb43f730520f0"
        },
        "date": 1798588039856,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0003359867399999996,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0010456547600000005,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.00014656654000000003,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.0004046169600000007,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0006724409600000001,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.023499175520000002,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "879d29dd508551d6d2dde2e0b718cf704a3ee797",
          "message": "Merge pull request #240 from jonattanva/claude/emptied-picker\n\nfix(react): report an emptied picker as any other field",
          "timestamp": "2026-12-29T19:19:19-05:00",
          "tree_id": "6dbba97a5224f2a7a7cacfc0f8bb069761369b87",
          "url": "https://github.com/jonattanva/luna-form/commit/879d29dd508551d6d2dde2e0b718cf704a3ee797"
        },
        "date": 1798590003348,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "prepare: simple form (10 fields)",
            "value": 0.0002989080799999999,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields)",
            "value": 0.0009318258400000002,
            "unit": "ms"
          },
          {
            "name": "prepare: large form (50 fields) with definition",
            "value": 0.0001569193000000007,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (3 sections x 10 fields)",
            "value": 0.00039792642,
            "unit": "ms"
          },
          {
            "name": "prepare: sections (5 sections x 20 fields)",
            "value": 0.0005417355399999997,
            "unit": "ms"
          },
          {
            "name": "resolveRefs: array with $ref (20 items)",
            "value": 0.021239379760000003,
            "unit": "ms"
          }
        ]
      }
    ],
    "Luna Form browser benchmarks": [
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4b92dbdff68a5bf0650eb88530d7e2028f4a34c6",
          "message": "Merge pull request #141 from jonattanva/claude/held-options-to-main\n\nfix(form): check the value a field holds when its options cannot show it",
          "timestamp": "2026-11-03T15:37:23-05:00",
          "tree_id": "0de11970074337d8d59282c86e262626660b607b",
          "url": "https://github.com/jonattanva/luna-form/commit/4b92dbdff68a5bf0650eb88530d7e2028f4a34c6"
        },
        "date": 1793738345214,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 37.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 21.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "44e0c0308c691005faf1f8093c75660e6034bdca",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-03T15:54:11-05:00",
          "tree_id": "a3aa20296c34ae25f673a1a2dbf0508642de953d",
          "url": "https://github.com/jonattanva/luna-form/commit/44e0c0308c691005faf1f8093c75660e6034bdca"
        },
        "date": 1793739366650,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 60,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 20.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "12ef539bfd4ec4d64e42fe9372e72d74cb130ffa",
          "message": "Merge pull request #142 from jonattanva/claude/date-fns-direct-imports\n\nperf(date): import each date-fns function and locale by its own path",
          "timestamp": "2026-11-03T22:14:42-05:00",
          "tree_id": "e362391e07e942b7b442c82771658323144adcc1",
          "url": "https://github.com/jonattanva/luna-form/commit/12ef539bfd4ec4d64e42fe9372e72d74cb130ffa"
        },
        "date": 1793762163577,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 56.2,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 21.3,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "843c2cb549b99dd41e4cd3eefb7949a138a4d547",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-03T22:55:06-05:00",
          "tree_id": "fc65c9323250e0162df52ff591c7817c4e128fc4",
          "url": "https://github.com/jonattanva/luna-form/commit/843c2cb549b99dd41e4cd3eefb7949a138a4d547"
        },
        "date": 1793764588472,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 67.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 20.8,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "77d60399a4d77564a19cc6c8b2825bda2250248f",
          "message": "Merge pull request #143 from jonattanva/claude/transform-typed-only\n\nfix(input): keep a value the form receives as it came",
          "timestamp": "2026-11-08T13:20:24-05:00",
          "tree_id": "63ceeba62485ce6564fc4244e0de302f9eeed266",
          "url": "https://github.com/jonattanva/luna-form/commit/77d60399a4d77564a19cc6c8b2825bda2250248f"
        },
        "date": 1794162097724,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 53.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 24.4,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "70499909fd71b33b0f6776ce66bdda89f0016137",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-08T13:22:33-05:00",
          "tree_id": "8db49208331bc714cbbc223aba6742b7f38efa89",
          "url": "https://github.com/jonattanva/luna-form/commit/70499909fd71b33b0f6776ce66bdda89f0016137"
        },
        "date": 1794162247579,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 55.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 20.8,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e8c61ac5ecb5e60cd614e329175f22d8a9727bf7",
          "message": "Merge pull request #144 from jonattanva/claude/render-bundle-cleanup\n\nperf: cut renders and up-front JavaScript the form does not need, and remove duplicate and dead code",
          "timestamp": "2026-11-09T11:33:36-05:00",
          "tree_id": "1869a3353ff1d59cc75ccfa46f54f2b2ad6dfcf1",
          "url": "https://github.com/jonattanva/luna-form/commit/e8c61ac5ecb5e60cd614e329175f22d8a9727bf7"
        },
        "date": 1794242085151,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 65.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 19.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6720fe726252828cf8663d7d2c0f13c0b6102b73",
          "message": "Merge pull request #145 from jonattanva/claude/transform-typed-text\n\nfix(input): rewrite only what the user types, not the text it kept",
          "timestamp": "2026-11-09T14:02:09-05:00",
          "tree_id": "d1fd4ac967e91fe92ffef37f483c66140ba497a9",
          "url": "https://github.com/jonattanva/luna-form/commit/6720fe726252828cf8663d7d2c0f13c0b6102b73"
        },
        "date": 1794250996031,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 42.4,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 17.2,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "8c184482692afe52c6a92fdb2a40a5bc1dcb9568",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-09T14:10:48-05:00",
          "tree_id": "da969ae11c857eb05fb5cbb2380039b7ae0b9ee2",
          "url": "https://github.com/jonattanva/luna-form/commit/8c184482692afe52c6a92fdb2a40a5bc1dcb9568"
        },
        "date": 1794251520413,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 53.1,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 22.3,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9debe8a58551b1350d9532472533550b74c2de79",
          "message": "Merge pull request #146 from jonattanva/claude/declared-list-rows\n\nfix(form): name the fields a list's rows leave out in withDeclaredFields",
          "timestamp": "2026-11-16T00:47:47-05:00",
          "tree_id": "3ce2f4b9da3410df83c884dbec0521182a178ae7",
          "url": "https://github.com/jonattanva/luna-form/commit/9debe8a58551b1350d9532472533550b74c2de79"
        },
        "date": 1794808136366,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 40.4,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 14.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a9930285de1c8591d36674c0adca373c80b24431",
          "message": "Merge pull request #147 from jonattanva/claude/agent-tools\n\nAgent tools: plan, phase 0 prototype and the tool schema",
          "timestamp": "2026-11-16T16:01:49-05:00",
          "tree_id": "1a389f9b69a854f97704d7d460c63db1b7a603c5",
          "url": "https://github.com/jonattanva/luna-form/commit/a9930285de1c8591d36674c0adca373c80b24431"
        },
        "date": 1794862979202,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 59.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 18.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fa696793f02a51e02e56c940a509c05d18af1ec7",
          "message": "Merge pull request #148 from jonattanva/dependabot/npm_and_yarn/next-16.4.5\n\nbuild(deps): bump next from 16.4.3 to 16.4.5",
          "timestamp": "2026-11-17T15:37:49-05:00",
          "tree_id": "2c0d3d744f435c26d1a39e1137a72824cad89226",
          "url": "https://github.com/jonattanva/luna-form/commit/fa696793f02a51e02e56c940a509c05d18af1ec7"
        },
        "date": 1794947934891,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 48.7,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 22.2,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "38f28fece87d4a71180df783f79d1571cceff420",
          "message": "Merge pull request #149 from jonattanva/claude/agent-apply\n\nAgent tools: write a field from outside, and the four form tools",
          "timestamp": "2026-11-17T15:39:39-05:00",
          "tree_id": "e18a97805b8bb371e3a2b727d13037fb9f451575",
          "url": "https://github.com/jonattanva/luna-form/commit/38f28fece87d4a71180df783f79d1571cceff420"
        },
        "date": 1794948049786,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 38.4,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 14.9,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8861e214b10c6bf7b517570c6aefc029686208cb",
          "message": "Merge pull request #150 from jonattanva/claude/agent-host\n\nAgent tools: the agent prop, the real host, WebMCP and callTool",
          "timestamp": "2026-11-17T15:42:23-05:00",
          "tree_id": "e657a0288fcfe1c79619fb232a1f6665c6dcf86e",
          "url": "https://github.com/jonattanva/luna-form/commit/8861e214b10c6bf7b517570c6aefc029686208cb"
        },
        "date": 1794948241723,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 57.6,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 23.4,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b9ac695cfede877ffa11f1387a4540d655c3d551",
          "message": "Merge pull request #151 from jonattanva/dependabot/npm_and_yarn/examples/with-next-vanilla/next-16.4.5\n\nbuild(deps): bump next from 16.4.3 to 16.4.5 in /examples/with-next-vanilla",
          "timestamp": "2026-11-17T15:56:35-05:00",
          "tree_id": "2e8741aad0316535f65df5795cb669f2961449f7",
          "url": "https://github.com/jonattanva/luna-form/commit/b9ac695cfede877ffa11f1387a4540d655c3d551"
        },
        "date": 1794949070628,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 33.6,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 12.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "113493c44c59138467a37ef6149d0fc285a445e2",
          "message": "Merge pull request #152 from jonattanva/dependabot/npm_and_yarn/examples/with-next-shadcn/next-16.4.5\n\nbuild(deps): bump next from 16.4.3 to 16.4.5 in /examples/with-next-shadcn",
          "timestamp": "2026-11-17T16:06:47-05:00",
          "tree_id": "e46272dcbbe145ca7818ecfdae1be93d3e6bcec4",
          "url": "https://github.com/jonattanva/luna-form/commit/113493c44c59138467a37ef6149d0fc285a445e2"
        },
        "date": 1794949676221,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 61,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 21.2,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1b54bbc233c0cb0230d44afed0a79e39d982c1ef",
          "message": "Merge pull request #153 from jonattanva/claude/agent-leaf-paths\n\nAgent tools: write one field of one row by its route",
          "timestamp": "2026-11-17T16:17:33-05:00",
          "tree_id": "b3694408d0a8df6f393fe940a95a323e3614df67",
          "url": "https://github.com/jonattanva/luna-form/commit/1b54bbc233c0cb0230d44afed0a79e39d982c1ef"
        },
        "date": 1794950341042,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 45.9,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.5,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "31a896fbf1da38170f2bea7ed971ffa7f42688a8",
          "message": "Merge pull request #155 from jonattanva/claude/agent-bundle\n\nAgent tools: load build, registration and submit on demand, and three bundle budgets",
          "timestamp": "2026-11-17T20:50:20-05:00",
          "tree_id": "01bf21fcfd0ec83dfc87d5ee70cac051aa3a8f12",
          "url": "https://github.com/jonattanva/luna-form/commit/31a896fbf1da38170f2bea7ed971ffa7f42688a8"
        },
        "date": 1794966696383,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 51.1,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "00fab0f66e87807ff1825a1f46900597c86c434c",
          "message": "Merge pull request #156 from jonattanva/claude/agent-e2e\n\nAgent tools: end-to-end coverage with real WebMCP, and the before and after measurement",
          "timestamp": "2026-11-17T21:45:28-05:00",
          "tree_id": "0c29f31308b28a5e62935178a57a0c44e12f2bcd",
          "url": "https://github.com/jonattanva/luna-form/commit/00fab0f66e87807ff1825a1f46900597c86c434c"
        },
        "date": 1794969991386,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 32.1,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 12.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "85a1a32c77b0b6cba4c61fa18c6727b557fd74dc",
          "message": "Merge pull request #157 from jonattanva/claude/replayed-change-events\n\nMove the replayed change events out of InputBase into useReplayedChangeEvents",
          "timestamp": "2026-11-17T22:00:38-05:00",
          "tree_id": "9b993382ab653386aa94712442421f6c2a01d799",
          "url": "https://github.com/jonattanva/luna-form/commit/85a1a32c77b0b6cba4c61fa18c6727b557fd74dc"
        },
        "date": 1794970908928,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 43.6,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "542c98c4a6d484c38ec50fad31672fc1f3d5af5e",
          "message": "Merge pull request #158 from jonattanva/claude/validation-messages\n\nValidation messages in the library's words and the form's language",
          "timestamp": "2026-11-17T22:49:26-05:00",
          "tree_id": "bf1b9fa1e09e0cbf3f5406a338173c79af12f889",
          "url": "https://github.com/jonattanva/luna-form/commit/542c98c4a6d484c38ec50fad31672fc1f3d5af5e"
        },
        "date": 1794973823169,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 32.4,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 12.8,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d43e7a7b6ebfdf529c4ea4e36f772c328e97410f",
          "message": "Merge pull request #159 from jonattanva/claude/reset-after-submit\n\nfix(react): start the form over on a store of its own after a successful submit",
          "timestamp": "2026-11-18T07:34:02-05:00",
          "tree_id": "dda39d9e7b4cfd4b9bea44f9c5aed99ffe3dee7c",
          "url": "https://github.com/jonattanva/luna-form/commit/d43e7a7b6ebfdf529c4ea4e36f772c328e97410f"
        },
        "date": 1795005668414,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 39.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 17.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8781a671c1bc2a83d5639a29b858f358bc942e82",
          "message": "Merge pull request #160 from jonattanva/claude/close-phase-1\n\ndocs(plan): close phase 1 with the acceptance criteria met and what moves on to phases 2 and 3",
          "timestamp": "2026-11-18T07:51:50-05:00",
          "tree_id": "fa59f31bc8e92b0366c7bcb79b78736a3504100e",
          "url": "https://github.com/jonattanva/luna-form/commit/8781a671c1bc2a83d5639a29b858f358bc942e82"
        },
        "date": 1795006359105,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 31,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 11.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c1b658d8f5e3e111908f59563ea444536d5620e0",
          "message": "Merge pull request #161 from jonattanva/claude/settle-under-load\n\nfix(react): wait for the page to draw a field a fill reveals or unlocks",
          "timestamp": "2026-11-18T10:17:58-05:00",
          "tree_id": "2fe272317a4228ddfc0cd8820e8321469a5c6f60",
          "url": "https://github.com/jonattanva/luna-form/commit/c1b658d8f5e3e111908f59563ea444536d5620e0"
        },
        "date": 1795015253363,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 41.2,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "06152c6519556fed46e979489ba3cdf1603a6325",
          "message": "Merge pull request #162 from jonattanva/claude/bundle-margin\n\nci: raise the bundle budgets to 400 kB total and 33 kB gzip on the main path, with the figures they guard",
          "timestamp": "2026-11-18T11:30:40-05:00",
          "tree_id": "c28a27ab9ce43fa079e7778485455a64c168bb7f",
          "url": "https://github.com/jonattanva/luna-form/commit/06152c6519556fed46e979489ba3cdf1603a6325"
        },
        "date": 1795019507521,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 63.4,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 22.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "58885efb7e5493accf77d6f66b63a0f850886c18",
          "message": "Merge pull request #163 from jonattanva/claude/submit-without-validation\n\nfix(react): end a submit that checks nothing the way any other ends",
          "timestamp": "2026-11-18T12:30:23-05:00",
          "tree_id": "f1323c0b2ac87b5886d47f654c43b34a865b0d8e",
          "url": "https://github.com/jonattanva/luna-form/commit/58885efb7e5493accf77d6f66b63a0f850886c18"
        },
        "date": 1795023092050,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 53.7,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 18.9,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6e2ad9ef333415a404edb2d4d36bd6aedf80a956",
          "message": "Merge pull request #164 from jonattanva/claude/ci-playwright-image\n\nci: run the e2e tests in the Playwright image instead of installing browser packages on the runner",
          "timestamp": "2026-11-18T12:36:43-05:00",
          "tree_id": "b7df9a6263d9e01131e096d06d24995843372010",
          "url": "https://github.com/jonattanva/luna-form/commit/6e2ad9ef333415a404edb2d4d36bd6aedf80a956"
        },
        "date": 1795023454047,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 38.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 14.9,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "784af7e18bd2ca99094b837783a5cce7fc49d0e1",
          "message": "Merge pull request #166 from jonattanva/claude/five-form-measurement\n\ndocs(plan): measure a page of five forms and answer when a grouped mode pays",
          "timestamp": "2026-11-18T13:29:32-05:00",
          "tree_id": "c26b123d4cde27b19b51e29dea20843c324808cf",
          "url": "https://github.com/jonattanva/luna-form/commit/784af7e18bd2ca99094b837783a5cce7fc49d0e1"
        },
        "date": 1795026650613,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 49.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 22.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8b2903c76b3627c572f8a5b54a6fef5ea492be7d",
          "message": "Merge pull request #167 from jonattanva/claude/value-change-source\n\nfeat(react): tell onValueChange who made each change",
          "timestamp": "2026-11-18T14:52:28-05:00",
          "tree_id": "edef8f01212df52521c72320ef3ec88aeb55caf3",
          "url": "https://github.com/jonattanva/luna-form/commit/8b2903c76b3627c572f8a5b54a6fef5ea492be7d"
        },
        "date": 1795031633085,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 56.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 18.5,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f09e431a87f49bbb0d5a9311ae8dc673544e0e65",
          "message": "Merge pull request #168 from jonattanva/claude/agent-person-changed\n\nfeat(react): keep a fill from writing over what a person changed",
          "timestamp": "2026-11-18T16:37:19-05:00",
          "tree_id": "cdc15058f57c08dc8cb84b97e738ff20edeb8f20",
          "url": "https://github.com/jonattanva/luna-form/commit/f09e431a87f49bbb0d5a9311ae8dc673544e0e65"
        },
        "date": 1795038194561,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 47.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.8,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e1691e4d672aaf5753757faf5faaba86bfaa0ce1",
          "message": "Merge pull request #169 from jonattanva/claude/agent-highlight\n\nfeat(react): show the person an agent at work on the form",
          "timestamp": "2026-11-18T16:45:11-05:00",
          "tree_id": "f61455b80484056f9c468c77aaa5c78aab2dd08b",
          "url": "https://github.com/jonattanva/luna-form/commit/e1691e4d672aaf5753757faf5faaba86bfaa0ce1"
        },
        "date": 1795038389819,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 56.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 19.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f42bbb646244dab0a3b5036209ba07a38aad9c07",
          "message": "Merge pull request #170 from jonattanva/claude/remote-options\n\nfeat(react): wait for the options a field fetches, and say what brings them",
          "timestamp": "2026-11-18T18:06:53-05:00",
          "tree_id": "6c2381b7d8e1bff353fd7d32d47705142494a5e6",
          "url": "https://github.com/jonattanva/luna-form/commit/f42bbb646244dab0a3b5036209ba07a38aad9c07"
        },
        "date": 1795043301134,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 41.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3e0681903bf69b2758ffb812edd4a9c3477e7051",
          "message": "Merge pull request #171 from jonattanva/claude/agent-call-log\n\nfeat(react): tell the host of every call an agent makes",
          "timestamp": "2026-11-18T19:51:27-05:00",
          "tree_id": "00c2ab1f283e668ff6f760d991db660b40dc2014",
          "url": "https://github.com/jonattanva/luna-form/commit/3e0681903bf69b2758ffb812edd4a9c3477e7051"
        },
        "date": 1795049558230,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 58.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 19.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "aaf6992e49e551a07c026b6c0d33d86b033df0d8",
          "message": "Merge pull request #172 from jonattanva/claude/authoring-tools\n\nfeat(editor): let an agent read, write and check the form the editor holds",
          "timestamp": "2026-11-19T12:33:25-05:00",
          "tree_id": "7acbac4382daf45535e373146d078367a3c8f5a9",
          "url": "https://github.com/jonattanva/luna-form/commit/aaf6992e49e551a07c026b6c0d33d86b033df0d8"
        },
        "date": 1795109676715,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 49.7,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 14.5,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5d817faa5e000d33f2262b5b5dc0ba9406a4e1a0",
          "message": "Merge pull request #173 from jonattanva/claude/agent-fixed-list\n\nfix(react): keep the rows of a fixed list from an agent, and ask only for what the person gave",
          "timestamp": "2026-11-19T12:33:48-05:00",
          "tree_id": "1c420343342fb941199d1faba77247956bb4662b",
          "url": "https://github.com/jonattanva/luna-form/commit/5d817faa5e000d33f2262b5b5dc0ba9406a4e1a0"
        },
        "date": 1795109708144,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 67,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 18.3,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1df3fd47b44456d9bec1da51f129e978bc47d667",
          "message": "Merge pull request #174 from jonattanva/claude/editor-remote-patterns\n\nfix(core): read a source's URL for remotePatterns the way the fetcher calls it",
          "timestamp": "2026-11-19T12:54:20-05:00",
          "tree_id": "55bd70e726e2f628f20b21885d187beee8c5146a",
          "url": "https://github.com/jonattanva/luna-form/commit/1df3fd47b44456d9bec1da51f129e978bc47d667"
        },
        "date": 1795110937308,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 57.2,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.4,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "43dc86aa90f7dd2c31639953da55ef4923872131",
          "message": "Merge pull request #176 from jonattanva/claude/luna-form-command-restructure-8c9f7f\n\nAdd /audit and /test-audit commands with an in-repo findings registry, and their first runs",
          "timestamp": "2026-11-19T13:10:40-05:00",
          "tree_id": "995a959b0b75822828fa22b52c1923eda27f33f2",
          "url": "https://github.com/jonattanva/luna-form/commit/43dc86aa90f7dd2c31639953da55ef4923872131"
        },
        "date": 1795111902818,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 41.9,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.5,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3496fc93adfbff5ddb9b0cb13fc592ce26a4bb01",
          "message": "Merge pull request #177 from jonattanva/claude/s-02-unused-exports\n\nStop exporting what nothing imports",
          "timestamp": "2026-11-19T13:20:20-05:00",
          "tree_id": "33aecb37d124cc83e38e434ec9bdd9b2a976f118",
          "url": "https://github.com/jonattanva/luna-form/commit/3496fc93adfbff5ddb9b0cb13fc592ce26a4bb01"
        },
        "date": 1795112488408,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 57.6,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "057920a52aba4069b5a67817f0f78a6560d60b0d",
          "message": "Merge pull request #175 from jonattanva/claude/schema-text-length\n\nfix(core): keep long host text out of what an agent reads first",
          "timestamp": "2026-11-19T13:31:18-05:00",
          "tree_id": "b725ecd406be5d8003fe87995298e64f8ca2f4b8",
          "url": "https://github.com/jonattanva/luna-form/commit/057920a52aba4069b5a67817f0f78a6560d60b0d"
        },
        "date": 1795113396477,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 38.2,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.8,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8fa8adf4ce6e2924e60b3bfe3ccd848717dffd21",
          "message": "Merge pull request #179 from jonattanva/claude/remove-preserve-values\n\nrefactor(react): remove the preserveValues option",
          "timestamp": "2026-11-19T13:39:22-05:00",
          "tree_id": "a8eb48c515a0930ca7e75d893f68e194c2504c36",
          "url": "https://github.com/jonattanva/luna-form/commit/8fa8adf4ce6e2924e60b3bfe3ccd848717dffd21"
        },
        "date": 1795113650479,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 39.1,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c4db2d423db0013500e9d50fec2579034ef905f4",
          "message": "Merge pull request #178 from jonattanva/claude/bug-02-resolve-target\n\nfix(core): read a row-relative target's list name as text, not as a pattern",
          "timestamp": "2026-11-19T13:46:30-05:00",
          "tree_id": "03c0d8ce23b84cb372c7199c1b794f967e74cb28",
          "url": "https://github.com/jonattanva/luna-form/commit/c4db2d423db0013500e9d50fec2579034ef905f4"
        },
        "date": 1795114059282,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 40.4,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 17,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8df8ac5250fcd33134f76ed5b2ef93d06c296651",
          "message": "Merge pull request #180 from jonattanva/claude/brave-boyd-aee2b6\n\nfix(react): move the focus to the first field with an error after a failed submit",
          "timestamp": "2026-11-19T13:47:07-05:00",
          "tree_id": "3f193e7ca5fa79eca88a08a65ee2c6f1ca2a6ae6",
          "url": "https://github.com/jonattanva/luna-form/commit/8df8ac5250fcd33134f76ed5b2ef93d06c296651"
        },
        "date": 1795114103712,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 59.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 22.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b2a53eeb9576a0e978071709b7e3092961e42c72",
          "message": "Merge pull request #181 from jonattanva/claude/audit-registry-fixes\n\nRecord the fixes for S-02, BUG-02 and U-02 in the audit registry",
          "timestamp": "2026-11-19T13:58:15-05:00",
          "tree_id": "841cdc1eaa2af2fcbd943d06b58df40fe5ba58d3",
          "url": "https://github.com/jonattanva/luna-form/commit/b2a53eeb9576a0e978071709b7e3092961e42c72"
        },
        "date": 1795114764642,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 52.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 14.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5b2663075d393e62a2cb79e53651aef37e29b045",
          "message": "Merge pull request #183 from jonattanva/claude/nice-gould-5736e0\n\nchore: add the Playwright MCP server and playwright-cli skill for agents",
          "timestamp": "2026-11-19T14:20:48-05:00",
          "tree_id": "888c6be825314f544c27c6dac88adc2973b3a315",
          "url": "https://github.com/jonattanva/luna-form/commit/5b2663075d393e62a2cb79e53651aef37e29b045"
        },
        "date": 1795116158878,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 33.9,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "65c4dd493b3831aa5dbdd68b1034b2a6c4dcd997",
          "message": "Merge pull request #184 from jonattanva/claude/audit-registry-merged\n\nMark BUG-02 and U-02 fixed in the audit registry",
          "timestamp": "2026-11-19T14:46:38-05:00",
          "tree_id": "ed43682626e14dc63dda221cab582c19021e56f5",
          "url": "https://github.com/jonattanva/luna-form/commit/65c4dd493b3831aa5dbdd68b1034b2a6c4dcd997"
        },
        "date": 1795117680284,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 40.9,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 18.4,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "876f23e33b9139ce3c9d001a87ca9ed2e901025b",
          "message": "Merge pull request #185 from jonattanva/claude/notes-unchecked-submit\n\nfix(core): leave out of the agent schema the rules a submit that checks nothing skips",
          "timestamp": "2026-11-19T14:47:05-05:00",
          "tree_id": "223f7ca5005e9801cc9fcdc1768d9a4601bf1580",
          "url": "https://github.com/jonattanva/luna-form/commit/876f23e33b9139ce3c9d001a87ca9ed2e901025b"
        },
        "date": 1795117750455,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 34.4,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 17.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1ba5ea61d00b1402aaf4deb32e2025c53e7558b8",
          "message": "Merge pull request #186 from jonattanva/claude/heuristic-bose-fe6153\n\ntest(audit): record the feature x level matrix and unit coverage map",
          "timestamp": "2026-11-19T15:00:34-05:00",
          "tree_id": "99e51b7dbedc459b0c344b8436f10c716eddfce1",
          "url": "https://github.com/jonattanva/luna-form/commit/1ba5ea61d00b1402aaf4deb32e2025c53e7558b8"
        },
        "date": 1795118778005,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 35.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.2,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9cfa7b186d23feb7b72a91f7636062d59940ad91",
          "message": "Merge pull request #187 from jonattanva/claude/trim-output-schemas\n\nrefactor(react): lighten the agent tools' output schemas",
          "timestamp": "2026-11-19T15:14:09-05:00",
          "tree_id": "189c4f5222daaedf4651170927e46ff22a65ff71",
          "url": "https://github.com/jonattanva/luna-form/commit/9cfa7b186d23feb7b72a91f7636062d59940ad91"
        },
        "date": 1795119372472,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 37.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 17.3,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4ed25fe195404a2ab3a15a6d2462f3e37c4259cd",
          "message": "Merge pull request #189 from jonattanva/claude/measure-remount\n\ntest(perf): measure a 200-field form starting over after a submit",
          "timestamp": "2026-11-19T15:19:45-05:00",
          "tree_id": "96209f4a8bc64fa8218364ea7924096c39d89eab",
          "url": "https://github.com/jonattanva/luna-form/commit/4ed25fe195404a2ab3a15a6d2462f3e37c4259cd"
        },
        "date": 1795119651077,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 38.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 13.6,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 35.4,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "afc8a061df65a09b88e7a71017577016cb9a7488",
          "message": "Merge pull request #190 from jonattanva/claude/youthful-carson-896dd3\n\nfix(editor): forward the form's ARIA attributes to the focused element",
          "timestamp": "2026-11-19T15:27:25-05:00",
          "tree_id": "8a7d38303d9162ec8f3f9f10fc0bee12be9ab541",
          "url": "https://github.com/jonattanva/luna-form/commit/afc8a061df65a09b88e7a71017577016cb9a7488"
        },
        "date": 1795120129659,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 41.7,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.2,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 44.2,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e8ff36c3c40dfd5f0401fa3e38fe19de89336b4c",
          "message": "Merge pull request #191 from jonattanva/claude/audit-registry-dup01-u01\n\nMark DUP-01 and U-01 fixed in the audit registry",
          "timestamp": "2026-11-19T15:43:07-05:00",
          "tree_id": "9fdb68f9d963eca9bba61cdc3a1b018a3c0fbb95",
          "url": "https://github.com/jonattanva/luna-form/commit/e8ff36c3c40dfd5f0401fa3e38fe19de89336b4c"
        },
        "date": 1795121064312,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 41.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 14.6,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 40.8,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "19d92769d6ac55bff00fbc16b0adc7ef75e180e7",
          "message": "Merge pull request #193 from jonattanva/claude/row-scoped-rules\n\nfix(react): read a list row's requiredWhen, rules and custom in its own row",
          "timestamp": "2026-11-19T16:08:50-05:00",
          "tree_id": "42ea8d6f29624080227d05a6671ff5b96ccc992d",
          "url": "https://github.com/jonattanva/luna-form/commit/19d92769d6ac55bff00fbc16b0adc7ef75e180e7"
        },
        "date": 1795122602313,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 37.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 13.7,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 39.8,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ab7071c2b892a99bea2a78b8589c480fc98282d5",
          "message": "Merge pull request #192 from jonattanva/claude/gracious-greider-2f6afe\n\nPin the shared source request and fix the locked remote select",
          "timestamp": "2026-11-19T16:24:54-05:00",
          "tree_id": "25e8a281a72df90f9864d7be803297aaa0a2b00f",
          "url": "https://github.com/jonattanva/luna-form/commit/ab7071c2b892a99bea2a78b8589c480fc98282d5"
        },
        "date": 1795123581094,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 52.9,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 23.3,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 50.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0404f3afb5793e8add193e3819b1155fbcfee654",
          "message": "Merge pull request #194 from jonattanva/claude/check-row-rules\n\nfeat(core): tell a rule that names a field the form does not have",
          "timestamp": "2026-11-19T16:30:36-05:00",
          "tree_id": "816787fa759e60f1a85e5074c6bdf37864d8b84a",
          "url": "https://github.com/jonattanva/luna-form/commit/0404f3afb5793e8add193e3819b1155fbcfee654"
        },
        "date": 1795123921138,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 60.2,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.3,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 44.9,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fea86d4f841c4df6ecb3356d3f81f97280a040a1",
          "message": "Merge pull request #195 from jonattanva/claude/plan-security-done\n\ndocs(plan): mark the two security optionals done",
          "timestamp": "2026-11-19T16:42:16-05:00",
          "tree_id": "203ed65de6186ff2167371e4a2ada92fbf811842",
          "url": "https://github.com/jonattanva/luna-form/commit/fea86d4f841c4df6ecb3356d3f81f97280a040a1"
        },
        "date": 1795124623509,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 42.4,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 45.3,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "74bd258b4b880c801c0bd855e0407a5637ca3c34",
          "message": "Merge pull request #198 from jonattanva/claude/build-form-schema-lang\n\nfeat(core): validate on the server in the form's language",
          "timestamp": "2026-11-19T17:28:57-05:00",
          "tree_id": "8e0883f8348e57d35680d16e0b3c3b92eb0138a0",
          "url": "https://github.com/jonattanva/luna-form/commit/74bd258b4b880c801c0bd855e0407a5637ca3c34"
        },
        "date": 1795127408070,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 46.2,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.4,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 50.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "276089cf9735d5f30bd629dc892720234cfbfd47",
          "message": "Merge pull request #200 from jonattanva/claude/brave-poitras-d1ad5b\n\nci: run Firefox and WebKit e2e on next start in three shards",
          "timestamp": "2026-11-19T22:33:19-05:00",
          "tree_id": "1ad2ba5d8284cb0d6ca686965940907cf3191c84",
          "url": "https://github.com/jonattanva/luna-form/commit/276089cf9735d5f30bd629dc892720234cfbfd47"
        },
        "date": 1795145661702,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 41.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.2,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 45.9,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3b79406ad0b926d407ce18866b470a5ce9611ba8",
          "message": "Merge pull request #201 from jonattanva/claude/hue-04-contains-operator\n\ntest(core): cover the contains operator (HUE-04)",
          "timestamp": "2026-11-20T08:44:16-05:00",
          "tree_id": "df88cebf250b26df10bab7684f1bdff05da7db3b",
          "url": "https://github.com/jonattanva/luna-form/commit/3b79406ad0b926d407ce18866b470a5ce9611ba8"
        },
        "date": 1795182712009,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 53,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.3,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 43.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "572eef11615899d32c86b039a5e6cbc299578357",
          "message": "Merge pull request #202 from jonattanva/claude/fix-hue-02-rules-assertions\n\ntest(schema): cover min, max, minItems, maxItems and the array and any forms of when",
          "timestamp": "2026-11-20T08:57:42-05:00",
          "tree_id": "e1064d43ef956db4f77913c644d334f03a503b8d",
          "url": "https://github.com/jonattanva/luna-form/commit/572eef11615899d32c86b039a5e6cbc299578357"
        },
        "date": 1795183184208,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 52.1,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 23.8,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 51,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4acc12b2ead5f29bf5abf5aab69ea4553c2890b7",
          "message": "Merge pull request #203 from jonattanva/claude/bug-01-encode-source-url\n\nfix(core): encode values interpolated into a source url",
          "timestamp": "2026-11-20T09:14:22-05:00",
          "tree_id": "d7e8a444a04b8c552b5e34b0d4c4f7596076056d",
          "url": "https://github.com/jonattanva/luna-form/commit/4acc12b2ead5f29bf5abf5aab69ea4553c2890b7"
        },
        "date": 1795184132600,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 32.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 13,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 34.9,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "524082d5ac40bd2eb1d5e4a897d7258dc4fd04d6",
          "message": "Merge pull request #204 from jonattanva/claude/fix-hue-03-remote-failures\n\ntest(source): cover a remote source that answers an error, fails on the network or holds no array",
          "timestamp": "2026-11-20T09:25:31-05:00",
          "tree_id": "c2e88b407122880f362086a929ed02474d62e9d1",
          "url": "https://github.com/jonattanva/luna-form/commit/524082d5ac40bd2eb1d5e4a897d7258dc4fd04d6"
        },
        "date": 1795184807021,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 67.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 18.1,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 57.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e82a764b962fe073b2d610b567fa50f17046fff9",
          "message": "Merge pull request #206 from jonattanva/claude/s-01-knip-prettier-ci\n\nci: run knip and prettier in the lint job, with knip independent of the build",
          "timestamp": "2026-11-20T09:41:12-05:00",
          "tree_id": "12a40d5455618a2c2b2b4466d3baba01e6ec5dae",
          "url": "https://github.com/jonattanva/luna-form/commit/e82a764b962fe073b2d610b567fa50f17046fff9"
        },
        "date": 1795185760945,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 75.9,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 20.3,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 56.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b9084b76f47aa1673c62cc7afda5b49f323e506d",
          "message": "Merge pull request #208 from jonattanva/claude/fix-hue-01-inherited-member-guard\n\ntest(core): cover an inherited member in the middle of a dotted path",
          "timestamp": "2026-11-20T19:58:02-05:00",
          "tree_id": "9b8538ee4c531092ae797e2cb86fbddb4c15309a",
          "url": "https://github.com/jonattanva/luna-form/commit/b9084b76f47aa1673c62cc7afda5b49f323e506d"
        },
        "date": 1795222751452,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 43.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 12.6,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 42.9,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "00a31829df9d39f574d3c17c08e33b337729502d",
          "message": "Merge pull request #209 from jonattanva/claude/fix-flk-01-definition-ready\n\nfix(editor): render the preview's form only once the definition is read",
          "timestamp": "2026-11-21T23:30:59-05:00",
          "tree_id": "943041d98ddd577cc60ddd0cbb21c9985e9e0c81",
          "url": "https://github.com/jonattanva/luna-form/commit/00a31829df9d39f574d3c17c08e33b337729502d"
        },
        "date": 1795321944614,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 68.4,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 21.1,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 62.9,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f499fd37a898716ac95a96f1c24ec562ce9fbc39",
          "message": "Merge pull request #211 from jonattanva/claude/fix-gua-01-flaky-summary\n\nci(e2e): list flaky cases in the e2e-report summary (GUA-01)",
          "timestamp": "2026-11-22T00:31:59-05:00",
          "tree_id": "13b8e59d07ec3a1b74279757be99d9e1c20688df",
          "url": "https://github.com/jonattanva/luna-form/commit/f499fd37a898716ac95a96f1c24ec562ce9fbc39"
        },
        "date": 1795325583015,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 59.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 22.3,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 55.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "19b8f71c03e3689240c9ed5fe20a555a112797a6",
          "message": "Merge pull request #213 from jonattanva/claude/audit-2026-11-22\n\ndocs(audit): record the second library audit and BUG-04",
          "timestamp": "2026-11-23T07:22:52-05:00",
          "tree_id": "ef0b08680ba59f36a88fe9ac4a033fea0325d142",
          "url": "https://github.com/jonattanva/luna-form/commit/19b8f71c03e3689240c9ed5fe20a555a112797a6"
        },
        "date": 1795436649497,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 61.6,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 20.9,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 62,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "722a7f8df5ce0f1877d0a0927d96952f13c25be2",
          "message": "Merge pull request #214 from jonattanva/claude/bug-04-dot-segment-f17ab0\n\nfix(core): hold a source request when a value makes a dot segment",
          "timestamp": "2026-11-23T07:39:39-05:00",
          "tree_id": "34e6a9802524ed1abcd64f53df9081f221873c39",
          "url": "https://github.com/jonattanva/luna-form/commit/722a7f8df5ce0f1877d0a0927d96952f13c25be2"
        },
        "date": 1795437659078,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 49,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.2,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 50.5,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "1c4f52bbd9e0ed83871572ea2c90bc44a1b35846",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-23T07:59:40-05:00",
          "tree_id": "8210e0460c24bd6651f1a3e921d85c4afb8ed667",
          "url": "https://github.com/jonattanva/luna-form/commit/1c4f52bbd9e0ed83871572ea2c90bc44a1b35846"
        },
        "date": 1795438847945,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 36.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 12.7,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 36.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c6c56f3536885eabd87b29ddfb2ee2aa4260b09c",
          "message": "Merge pull request #216 from jonattanva/claude/declared-hidden-rules\n\nfix(react): tell a host's echo from a host change by the store, not the render",
          "timestamp": "2026-11-23T12:58:44-05:00",
          "tree_id": "1e5b79ef005c56c61d34cc3ce038979908758a12",
          "url": "https://github.com/jonattanva/luna-form/commit/c6c56f3536885eabd87b29ddfb2ee2aa4260b09c"
        },
        "date": 1795456805541,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 66.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 22.4,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 48,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "af885310482e8d131f7ad11431e13251033a6bb6",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-23T13:29:27-05:00",
          "tree_id": "7a64f6b1ff23a4de2851576ea73bdfa413e91b75",
          "url": "https://github.com/jonattanva/luna-form/commit/af885310482e8d131f7ad11431e13251033a6bb6"
        },
        "date": 1795458714286,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 35.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.4,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 43.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "db43c0b1bbf1c587f35f290dc93ed6d9f94d02a6",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-23T14:58:06-05:00",
          "tree_id": "5f5ec216545e834eefd7c4ff497fa532d07be98f",
          "url": "https://github.com/jonattanva/luna-form/commit/db43c0b1bbf1c587f35f290dc93ed6d9f94d02a6"
        },
        "date": 1795463971901,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 41.6,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 14.6,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 48.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "12d9df00df48e5390bf9e156665d477fac065ce4",
          "message": "Merge pull request #217 from jonattanva/claude/agent-tools-integration\n\nAgent tools: clearer notes and descriptions, agent.target, and positional row names",
          "timestamp": "2026-11-26T19:52:37-05:00",
          "tree_id": "a45f04abbc19fe0b345b07b2a3a463a622b8ec43",
          "url": "https://github.com/jonattanva/luna-form/commit/12d9df00df48e5390bf9e156665d477fac065ce4"
        },
        "date": 1795740832412,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 40.9,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 14.7,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 40,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "858898d0a4d3e7a017b518049e3b5684548f2cdb",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-26T20:01:39-05:00",
          "tree_id": "1d11b4af7987e5024872e3798963d7746fd24613",
          "url": "https://github.com/jonattanva/luna-form/commit/858898d0a4d3e7a017b518049e3b5684548f2cdb"
        },
        "date": 1795741391955,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 65.4,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 21.3,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 57.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a3bf8b43967c13187d0acef579562db9ff00959e",
          "message": "Merge pull request #218 from jonattanva/claude/luna-form-cross-field-validation-456691\n\nfix(core): run cross-field rules when another field fails its own type",
          "timestamp": "2026-11-30T09:50:47-05:00",
          "tree_id": "2e0649f7f520ad9b5c0603588402d71644e8b737",
          "url": "https://github.com/jonattanva/luna-form/commit/a3bf8b43967c13187d0acef579562db9ff00959e"
        },
        "date": 1796050342524,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 40.6,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.8,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 42.5,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "15a2a8183961957b0346c5f511c605e3a79f584d",
          "message": "upgrade dependencies",
          "timestamp": "2026-11-30T11:55:20-05:00",
          "tree_id": "0e15ec07e12cb90b79db7b43fb9b4625d27eb989",
          "url": "https://github.com/jonattanva/luna-form/commit/15a2a8183961957b0346c5f511c605e3a79f584d"
        },
        "date": 1796057790266,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 49.5,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 13.6,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 37.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6162ef82bb76973865b9c93f51c741b32173e715",
          "message": "Merge pull request #220 from jonattanva/dependabot/npm_and_yarn/minimatch-11.0.10\n\nbuild(deps): bump minimatch from 11.0.9 to 11.0.10",
          "timestamp": "2026-12-07T22:06:28-05:00",
          "tree_id": "94c8c451e66d2e21bbb0e4e92f037f5e61a1be77",
          "url": "https://github.com/jonattanva/luna-form/commit/6162ef82bb76973865b9c93f51c741b32173e715"
        },
        "date": 1796699297090,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 47.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.6,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 40.4,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "44318ff5a0073109496259405841eac23a58436c",
          "message": "Merge pull request #221 from jonattanva/claude/luna-form-keepvalue-state-24039d\n\nfix(react): keep the state of a field that keeps its value through a hide",
          "timestamp": "2026-12-07T22:08:16-05:00",
          "tree_id": "65c8a7e13fe155075b374fc35ec4619f722d3cd5",
          "url": "https://github.com/jonattanva/luna-form/commit/44318ff5a0073109496259405841eac23a58436c"
        },
        "date": 1796699371650,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 48.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.7,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 41.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "98c10b528c1d8ec3bb9580d0c3d687559ea7ab13",
          "message": "Merge pull request #223 from jonattanva/dependabot/npm_and_yarn/cross-spawn-7.1.2\n\nbuild(deps): bump cross-spawn from 7.0.6 to 7.1.2",
          "timestamp": "2026-12-07T23:58:31-05:00",
          "tree_id": "e337790b7f450ff0601ea3f93de9408da3c5df82",
          "url": "https://github.com/jonattanva/luna-form/commit/98c10b528c1d8ec3bb9580d0c3d687559ea7ab13"
        },
        "date": 1796705986774,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 55.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.8,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 42.3,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "02fbd77e89b134a85b8d386b3cf94970730dc146",
          "message": "Merge pull request #222 from jonattanva/claude/zealous-ardinghelli-4af803\n\nfix(react): pass over a late echo of a value the field already moved past",
          "timestamp": "2026-12-08T00:12:32-05:00",
          "tree_id": "0ba90f7ea8d3aea81a3807ac2118419c6e70ebfa",
          "url": "https://github.com/jonattanva/luna-form/commit/02fbd77e89b134a85b8d386b3cf94970730dc146"
        },
        "date": 1796706823166,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 37.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 12.7,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 30,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "ef2adfd6062d609f1576798e3854736e10a264f8",
          "message": "upgrade dependencies",
          "timestamp": "2026-12-08T00:18:57-05:00",
          "tree_id": "e46553b45ac44b12a581bf20a3c0de22b9375ca7",
          "url": "https://github.com/jonattanva/luna-form/commit/ef2adfd6062d609f1576798e3854736e10a264f8"
        },
        "date": 1796707213887,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 46.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 13.5,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 37.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd816abf8a33e2f2baaaec1db5c843b648112456",
          "message": "Merge pull request #224 from jonattanva/claude/list-follows-host\n\nfix(react): follow the row count a controlled host hands a list",
          "timestamp": "2026-12-17T15:45:18-05:00",
          "tree_id": "df02974b733208ae2b1a3777564e640438fa875b",
          "url": "https://github.com/jonattanva/luna-form/commit/fd816abf8a33e2f2baaaec1db5c843b648112456"
        },
        "date": 1797540403879,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 65.9,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 20.4,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 52.8,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "eedd50cd4e35f6532046e82f29764ddbff790955",
          "message": "upgrade dependencies",
          "timestamp": "2026-12-17T15:46:07-05:00",
          "tree_id": "e1b1b2b45257badf29b132d14263c17b43eba057",
          "url": "https://github.com/jonattanva/luna-form/commit/eedd50cd4e35f6532046e82f29764ddbff790955"
        },
        "date": 1797540456966,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 48.1,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 14.6,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 40.4,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fa324b75f3d823befae28b42479f59b3f6591648",
          "message": "Merge pull request #228 from jonattanva/claude/flk-editor-text\n\ntest(e2e): match form text exactly, not the code editor's JSON",
          "timestamp": "2026-12-18T23:53:45-05:00",
          "tree_id": "f9f9f660e01f9abcc96fdad342182b15c21b0241",
          "url": "https://github.com/jonattanva/luna-form/commit/fa324b75f3d823befae28b42479f59b3f6591648"
        },
        "date": 1797656102502,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 58.6,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 23.3,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 46.3,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0fdb652c4a11396a75d776303211c6ff0ba19a45",
          "message": "Merge pull request #231 from jonattanva/claude/shared-button\n\nrefactor(react): draw every form button from one shared Button",
          "timestamp": "2026-12-18T23:55:24-05:00",
          "tree_id": "5f71ccd94e821750b83d92e304e254324b638b1f",
          "url": "https://github.com/jonattanva/luna-form/commit/0fdb652c4a11396a75d776303211c6ff0ba19a45"
        },
        "date": 1797656192188,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 32.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 11.7,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 32.8,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a98f409a0df58ecf589c88f7b37f85534fcf656d",
          "message": "Merge pull request #226 from jonattanva/claude/value-change-cause\n\nfeat(react): say what set off a write a change event makes",
          "timestamp": "2026-12-19T00:54:55-05:00",
          "tree_id": "dc8066b55fd2aa09db6a1613d3f12c32271bb3de",
          "url": "https://github.com/jonattanva/luna-form/commit/a98f409a0df58ecf589c88f7b37f85534fcf656d"
        },
        "date": 1797659788420,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 47.1,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 17.2,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 37.5,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b48d48dbec6baf72bafe6603a07a7c01ecc1e6b5",
          "message": "Merge pull request #225 from jonattanva/claude/rule-write-target-rules\n\nfix(react): run the rules of a field a value rule writes, every time",
          "timestamp": "2026-12-19T01:18:24-05:00",
          "tree_id": "cb0a89a6c8e5e93493fd80ce708960aef69a08d7",
          "url": "https://github.com/jonattanva/luna-form/commit/b48d48dbec6baf72bafe6603a07a7c01ecc1e6b5"
        },
        "date": 1797661190724,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 48.2,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 15.7,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 44.3,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1c644dae7250d43186be8318bcd3eff72104f3df",
          "message": "Merge pull request #229 from jonattanva/claude/keep-stored-empty-target\n\nfix(react): keep an emptied target empty on opening and run a typed change when its field leaves",
          "timestamp": "2026-12-19T11:14:09-05:00",
          "tree_id": "20b514afce40fb11552544bc0ed8c7e2904f2c14",
          "url": "https://github.com/jonattanva/luna-form/commit/1c644dae7250d43186be8318bcd3eff72104f3df"
        },
        "date": 1797696934056,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 84.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 21.4,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 51.8,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7a56a02374168c74ddf38fd5d1edbafaf0693fb6",
          "message": "Merge pull request #227 from jonattanva/claude/uncontrolled-rows-transient\n\nfix(react): keep rule-given row values over the default and leave transient controls out of the submit",
          "timestamp": "2026-12-19T12:02:16-05:00",
          "tree_id": "7cb79f91f79355afee0fa059b6de7b815ff322e3",
          "url": "https://github.com/jonattanva/luna-form/commit/7a56a02374168c74ddf38fd5d1edbafaf0693fb6"
        },
        "date": 1797699821733,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 52.1,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 18,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 44.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e036a4141fc9402625707532c5f4d03a4aef62a9",
          "message": "Merge pull request #230 from jonattanva/claude/list-render-keystroke\n\nperf(react): leave a list alone on a keystroke a controlled host hands back",
          "timestamp": "2026-12-19T14:07:13-05:00",
          "tree_id": "fc921c4328bcc6987c950492728f22aa1ffa815e",
          "url": "https://github.com/jonattanva/luna-form/commit/e036a4141fc9402625707532c5f4d03a4aef62a9"
        },
        "date": 1797707319050,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 62.2,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 23.7,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 49.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3c1015785dc4b561fc1ded2aa8b849fc8249ed19",
          "message": "Merge pull request #232 from jonattanva/claude/host-entry-dispatch\n\nperf(react): set only the host entries a write changed",
          "timestamp": "2026-12-19T14:40:35-05:00",
          "tree_id": "0a2a668232887690fc9f0a6be5376b8862711ad7",
          "url": "https://github.com/jonattanva/luna-form/commit/3c1015785dc4b561fc1ded2aa8b849fc8249ed19"
        },
        "date": 1797709331688,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 56.1,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 21.8,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 54,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3044e8eff9ddc0ff6fd1968437fdd501ccd3536f",
          "message": "Merge pull request #233 from jonattanva/claude/value-entry-dispatch\n\nperf(react): set only the value entries a write changed",
          "timestamp": "2026-12-19T14:59:56-05:00",
          "tree_id": "05c92c0e4c1d724508d6c452e9200ffc7d761be1",
          "url": "https://github.com/jonattanva/luna-form/commit/3044e8eff9ddc0ff6fd1968437fdd501ccd3536f"
        },
        "date": 1797710487130,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 46.9,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 14.4,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 45.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9e2b3d03f3e9c2c9d9ce586e0fc4b41c2f1cb03e",
          "message": "Merge pull request #234 from jonattanva/claude/live-row-entries\n\nperf(react): read only the fields a row's preview conditions name",
          "timestamp": "2026-12-19T23:01:12-05:00",
          "tree_id": "66657826ccca3ce7dca8b487dde96c06c9cdaa68",
          "url": "https://github.com/jonattanva/luna-form/commit/9e2b3d03f3e9c2c9d9ce586e0fc4b41c2f1cb03e"
        },
        "date": 1797739361996,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 42.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 18.4,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 40.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "9623c9336439fe13f4e672b6108d00da59ea5e98",
          "message": "upgrade dependencies",
          "timestamp": "2026-12-19T23:33:43-05:00",
          "tree_id": "df505d3b199ac04b9e401d5bf5c8dca5f056a1ac",
          "url": "https://github.com/jonattanva/luna-form/commit/9623c9336439fe13f4e672b6108d00da59ea5e98"
        },
        "date": 1797741320413,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 53.3,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 17.4,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 38.5,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "15487d4eb565738c92dd990c26a33de042150880",
          "message": "Merge pull request #235 from jonattanva/claude/declared-key-never-stored\n\nfix(react): fill a target on opening when the host names it as undefined",
          "timestamp": "2026-12-20T01:08:34-05:00",
          "tree_id": "59937922b8cd2e8eb5cc6027582dc17a024c1071",
          "url": "https://github.com/jonattanva/luna-form/commit/15487d4eb565738c92dd990c26a33de042150880"
        },
        "date": 1797746994231,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 44.2,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 13.8,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 42.1,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "committer": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan Velasquez",
            "username": "jonattanva"
          },
          "distinct": true,
          "id": "0ebc930bcce072bd103a75497b7acfbeea9a927b",
          "message": "upgrade dependencies",
          "timestamp": "2026-12-20T11:44:01-05:00",
          "tree_id": "63ffe9aab8cf999d4436ae6f84fb1a96af9b4cc5",
          "url": "https://github.com/jonattanva/luna-form/commit/0ebc930bcce072bd103a75497b7acfbeea9a927b"
        },
        "date": 1797785150126,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 56,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 16.5,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 39.5,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "26426d1b5b6e729864a94bb7d89719aa43a77dfb",
          "message": "Merge pull request #236 from jonattanva/claude/emptied-default\n\nfix(react): keep what a person deletes deleted",
          "timestamp": "2026-12-28T17:25:41-05:00",
          "tree_id": "16dfa49e47b0666dfb14c91247ce02882aad0a12",
          "url": "https://github.com/jonattanva/luna-form/commit/26426d1b5b6e729864a94bb7d89719aa43a77dfb"
        },
        "date": 1798496830293,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 71.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 17.8,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 63.6,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "67c91cf2b6c80aad97ec4eedd2ae03b7d5d497e3",
          "message": "Merge pull request #237 from jonattanva/claude/host-value-first-render\n\nfix(react): show the host's value from the first render",
          "timestamp": "2026-12-29T01:04:21-05:00",
          "tree_id": "0a08a16f04551dbcf239a5be65af405231c0e2ed",
          "url": "https://github.com/jonattanva/luna-form/commit/67c91cf2b6c80aad97ec4eedd2ae03b7d5d497e3"
        },
        "date": 1798524391579,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 48.6,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 17.1,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 41,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9402625e4158f5580ac44f41d24e9e970629e25b",
          "message": "Merge pull request #238 from jonattanva/claude/open-as-saved\n\nfix(react): open a form the way it was saved",
          "timestamp": "2026-12-29T15:10:12-05:00",
          "tree_id": "79a9d9580877ca87c91fb8cb666b38e7c7b1046e",
          "url": "https://github.com/jonattanva/luna-form/commit/9402625e4158f5580ac44f41d24e9e970629e25b"
        },
        "date": 1798575095396,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 46.8,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 12.1,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 40.5,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "be8f78f2c8723b4f81eee83260dfb43f730520f0",
          "message": "Merge pull request #239 from jonattanva/claude/typed-before-ready\n\nfix(react): keep what is done in a form as it opens",
          "timestamp": "2026-12-29T18:46:19-05:00",
          "tree_id": "b5ebfbda76312d835a4cccb0fe39d608fd9a0f2b",
          "url": "https://github.com/jonattanva/luna-form/commit/be8f78f2c8723b4f81eee83260dfb43f730520f0"
        },
        "date": 1798588080459,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 91.1,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 19.9,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 67.7,
            "unit": "ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jonattanva89@gmail.com",
            "name": "Jonattan",
            "username": "jonattanva"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "879d29dd508551d6d2dde2e0b718cf704a3ee797",
          "message": "Merge pull request #240 from jonattanva/claude/emptied-picker\n\nfix(react): report an emptied picker as any other field",
          "timestamp": "2026-12-29T19:19:19-05:00",
          "tree_id": "6dbba97a5224f2a7a7cacfc0f8bb069761369b87",
          "url": "https://github.com/jonattanva/luna-form/commit/879d29dd508551d6d2dde2e0b718cf704a3ee797"
        },
        "date": 1798590036618,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "browser: form load time (50 fields)",
            "value": 57.2,
            "unit": "ms"
          },
          {
            "name": "browser: interaction time (10 fields)",
            "value": 21.5,
            "unit": "ms"
          },
          {
            "name": "browser: start over after a submit (200 fields)",
            "value": 50.6,
            "unit": "ms"
          }
        ]
      }
    ]
  }
}