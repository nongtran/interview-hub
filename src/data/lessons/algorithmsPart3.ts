import type { Lesson } from "../lessons";

export const ALGORITHMS_LESSONS_PART_3: Lesson[] = [
  // ===================== LESSON 13: BACKTRACKING =====================
  {
    id: "lesson-alg-13-backtracking",
    track: "algorithms",
    level: "advanced",
    order: 13,
    title: "Backtracking, Decision Trees & Constraint Pruning",
    subtitle:
      "Choose -> Explore -> Unchoose template, duplicate skipping, permutations, and O(1) N-Queens pruning",
    readMinutes: 10,
    summary:
      "Backtracking systematically explores a combinatorial decision tree using DFS, undoing each choice on return and pruning invalid branches early. It powers subsets, combinations, permutations, constraint solvers (N-Queens, Sudoku), and grid word search.",
    learningObjectives: [
      "Apply the universal Choose -> Explore -> Unchoose template cleanly without mutating saved results.",
      "Eliminate duplicate combinations on sorted inputs with `if (i > start && nums[i] == nums[i - 1]) continue`.",
      "Distinguish start-index iteration (Subsets/Combinations) from `used[]` tracking (Permutations).",
      "Prune constraint-satisfaction trees in O(1) per check using boolean arrays for columns and diagonals (N-Queens).",
    ],
    intuition: {
      title: "Exploring a Maze with Chalk Marks",
      body: "At every junction, pick one corridor (Choose), walk down it recursively (Explore), and if it hits a dead end or completes a solution, erase your chalk mark as you step back (Unchoose) so the next corridor sees a clean board. Early pruning closes off dead-end corridors before you ever walk down them.",
    },
    visual: {
      id: "backtracking",
      title: "Decision State-Space Tree with Early Pruning",
      caption:
        "Valid choices (emerald) advance down the decision tree toward leaf solutions; constraint violations (rose) are pruned immediately before recursing, and state is restored on backtrack.",
    },
    keyTakeaways: [
      "ALWAYS copy the mutable `path` (`new ArrayList<>(path)`) when adding to `res`—otherwise every entry in `res` ends up empty!",
      "Subsets/Combinations pass `start` index (`i + 1` for single use, `i` for unlimited reuse); Permutations iterate `0..n-1` with a `boolean[] used` array.",
      "To skip duplicates without a HashSet: sort first, then skip `if (i > start && nums[i] == nums[i - 1]) continue;` (skips duplicate sibling branches at the SAME tree level, while still allowing duplicate elements at deeper levels).",
      "For N-Queens, track occupied columns, main diagonals (`row - col + n`), and anti-diagonals (`row + col`) in O(1) boolean arrays instead of scanning the board.",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition & Complexity Signals",
        body: "Backtracking is appropriate when the problem asks for ALL valid configurations (subsets, permutations, paths, boards) and input size N is small (typically N <= 15–20).",
        table: {
          caption: "Backtracking Templates & State-Space Bounds",
          headers: ["Problem Family", "Loop & State Control", "Worst-Case Time", "Auxiliary Space"],
          rows: [
            ["Subsets / Power Set", "Loop `i = start..n-1`, recurse `i + 1`", "O(n * 2^n)", "O(n) depth"],
            ["Combination Sum II (with duplicates)", "Sort + `i > start && a[i] == a[i-1]` skip", "O(n * 2^n)", "O(n) depth"],
            ["Permutations", "Loop `i = 0..n-1` with `boolean[] used`", "O(n * n!)", "O(n) depth"],
            ["N-Queens / Sudoku / Word Search", "O(1) constraint sets + undo on return", "O(N!) pruned", "O(N) sets/stack"],
          ],
        },
      },
      {
        heading: "2. Combination Sum II (Sorted Duplicate Skipping)",
        body: "Sorting unlocks TWO huge wins: (1) early break as soon as `candidates[i] > remain` (pruning all larger candidates), and (2) skipping duplicate sibling branches with `if (i > start && candidates[i] == candidates[i - 1]) continue;`.",
        callout: {
          type: "example",
          title: "Dry-Run: candidates = [1, 1, 2, 5], target = 3",
          body: "start=0: pick i=0 (1) -> remain=2 -> pick i=1 (1, allowed because i==start!) -> remain=1 -> none -> backtrack -> pick i=2 (2) -> remain=0 -> RECORD [1, 2]! Back to start=0: i=1 (1) has i>0 && a[1]==a[0] -> SKIPPED (prevents duplicate [1, 2]).",
        },
        code: {
          language: "java",
          title: "CombinationSumII.java",
          snippet: `public List<List<Integer>> combinationSum2(int[] candidates, int target) {
  Arrays.sort(candidates);
  List<List<Integer>> res = new ArrayList<>();
  backtrack(candidates, target, 0, new ArrayList<>(), res);
  return res;
}

private void backtrack(int[] a, int remain, int start,
                       List<Integer> path, List<List<Integer>> res) {
  if (remain == 0) {
    res.add(new ArrayList<>(path)); // snapshot copy!
    return;
  }
  for (int i = start; i < a.length; i++) {
    if (a[i] > remain) break; // sorted pruning: all later elements are even larger
    if (i > start && a[i] == a[i - 1]) continue; // skip duplicate sibling branch

    path.add(a[i]);                       // 1. Choose
    backtrack(a, remain - a[i], i + 1, path, res); // 2. Explore
    path.remove(path.size() - 1);         // 3. Unchoose
  }
}`,
        },
      },
      {
        heading: "3. Permutations & O(1) Constraint Pruning (N-Queens)",
        body: "Permutations explore every unused index at each depth. In N-Queens, placing one queen per row reduces the problem to choosing a valid column per row—checking column, `row - col + n` (main diagonal), and `row + col` (anti-diagonal) in O(1).",
        code: {
          language: "java",
          title: "NQueensPruning.java",
          snippet: `public int totalNQueens(int n) {
  return placeRow(0, n, new boolean[n], new boolean[2 * n], new boolean[2 * n]);
}

private int placeRow(int row, int n, boolean[] cols, boolean[] diag1, boolean[] diag2) {
  if (row == n) return 1;
  int solutions = 0;

  for (int col = 0; col < n; col++) {
    int d1 = row - col + n; // constant along '\' main diagonals
    int d2 = row + col;     // constant along '/' anti-diagonals
    if (cols[col] || diag1[d1] || diag2[d2]) continue; // O(1) prune!

    cols[col] = diag1[d1] = diag2[d2] = true;          // Choose
    solutions += placeRow(row + 1, n, cols, diag1, diag2); // Explore
    cols[col] = diag1[d1] = diag2[d2] = false;         // Unchoose
  }
  return solutions;
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Pruning",
        definition:
          "Abandoning a branch as soon as a partial state cannot possibly lead to a valid or optimal solution.",
      },
      {
        term: "State-Space Tree",
        definition:
          "Conceptual tree of all partial decisions where leaves represent complete candidate configurations.",
      },
    ],
    interviewScript:
      "\"Because we need all unique combinations summing to target, I'll sort the array first so I can both prune early whenever `a[i] > remain` and skip duplicate sibling branches via `i > start && a[i] == a[i - 1]`. I'll snapshot `new ArrayList<>(path)` at base cases and state worst-case O(n * 2^n) time with O(n) recursion stack space.\"",
    interviewPitfalls: [
      "Adding `path` directly (`res.add(path)`) instead of copying (`new ArrayList<>(path)`), leaving every saved list mutated and empty.",
      "Writing `if (i > 0 && a[i] == a[i - 1])` instead of `i > start`—incorrectly blocks using duplicate values at deeper recursion levels (e.g., [1, 1]).",
      "Forgetting to unmark `visited`/`cols`/`diag` when returning from a recursive branch.",
    ],
    quickCheck: [
      {
        question:
          "In Combination Sum II, why must the duplicate check be `i > start && a[i] == a[i - 1]` rather than `i > 0 && a[i] == a[i - 1]`?",
        options: [
          "To prevent ArrayIndexOutOfBoundsException",
          "Because `i > start` skips duplicate choices at the SAME tree level while still allowing a second copy of the same number at a deeper recursion depth",
          "Because `start` is always 0",
          "Because `a` is unsorted",
        ],
        correctIndex: 1,
        explanation:
          "With `candidates = [1, 1, 2]` and `target = 2`, the second `1` must be allowed when `i == start` (depth 2) to form `[1, 1]`, but skipped when `i > start` (same level) to avoid duplicate `[1, 2]`.",
      },
      {
        question:
          "Why does `res.add(path)` produce a list of empty lists `[[], [], []]` at the end of backtracking?",
        options: [
          "Java clears ArrayLists automatically",
          "`path` is a single mutable list reference whose elements are all removed during unchoose steps; you must store `new ArrayList<>(path)`",
          "Backtracking overwrites local integers",
          "Recursion depth exceeded 10",
        ],
        correctIndex: 1,
        explanation:
          "All entries in `res` would point to the same mutable `path` object, which is empty once backtracking finishes.",
      },
    ],
    linkedQuestionId: "alg-adv-backtracking",
    references: [
      {
        label: "CP-Algorithms: Backtracking & Pruning Patterns",
        url: "https://cp-algorithms.com/",
      },
    ],
  },

  // ===================== LESSON 14: DYNAMIC PROGRAMMING =====================
  {
    id: "lesson-alg-14-dp",
    track: "algorithms",
    level: "advanced",
    order: 14,
    title: "Dynamic Programming (Memoization, Tabulation & Optimization)",
    subtitle:
      "The 4-step DP design framework, 1D/2D transitions, rolling-array space compression, and LIS in O(n log n)",
    readMinutes: 12,
    summary:
      "Dynamic Programming eliminates exponential recomputation whenever a recursive problem has Overlapping Subproblems and Optimal Substructure. Master the 4-step state-design framework so you can derive solutions to unfamiliar DP prompts on the spot.",
    learningObjectives: [
      "Apply the 4-Step DP Framework (State Definition -> Recurrence -> Base Cases & Order -> Space Compression).",
      "Convert Top-Down Recursion + Memoization into Bottom-Up Tabulation and O(n) rolling arrays.",
      "Implement 1D DP (Coin Change) and 2D DP (Edit Distance) with clear transition tables.",
      "Compare O(n^2) DP vs O(n log n) Patience-Sorting Binary Search for Longest Increasing Subsequence (LIS).",
    ],
    intuition: {
      title: "Dynamic Programming Is Just Recursion With a Notebook (or a Filled Grid)",
      body: "Backtracking explores every path because you need ALL paths. When you only need the BEST value or COUNT of ways, many branches land on the exact same subproblem `(i, remain)`. Caching each unique state once collapses O(2^n) trees into O(states * transitions_per_state) polynomial grids.",
    },
    visual: {
      id: "dp",
      title: "2D DP State Transition Grid (Edit Distance)",
      caption:
        "Cell dp[i][j] depends only on three already-computed neighbors: top (delete), left (insert), and top-left (replace/match)—enabling both O(m * n) tabulation and O(min(m, n)) rolling-row compression.",
    },
    keyTakeaways: [
      "The 4-Step DP Framework: (1) State meaning (`dp[i]` or `dp[i][j]`), (2) Transition recurrence, (3) Base cases + topological fill order, (4) Space compression (drop dimensions you no longer read).",
      "Top-Down Memoization is easiest to derive first (only computes reachable states); Bottom-Up Tabulation eliminates recursion stack overhead and enables rolling-array O(n) space.",
      "In 0/1 Knapsack compressed to 1D, iterate capacity BACKWARDS (`w = W..weight[i]`) so each item is used at most once; in Unbounded Knapsack (Coin Change), iterate FORWARDS.",
      "Always check if a DP problem has a monotonic predicate (Binary Search on Answer) or greedy/patience structure (O(n log n) LIS) that beats standard DP!",
    ],
    sections: [
      {
        heading: "1. The 4-Step DP Framework & Pattern Signals",
        body: "Never guess a DP table blindly—narrate these four steps aloud in your interview so your reasoning stays crystal clear:",
        steps: [
          "Step 1 — Define State Meaning: Write one exact English sentence (e.g., `dp[a]` = minimum coins needed to form amount `a`).",
          "Step 2 — Write Recurrence: Express `dp[state]` strictly in terms of smaller subproblems (e.g., `dp[a] = 1 + min(dp[a - coin])`).",
          "Step 3 — Base Cases & Fill Order: Initialize trivial states (`dp[0] = 0`) and fill in dependency order so every RHS cell is already computed.",
          "Step 4 — Space Optimization: If row `i` only reads row `i - 1`, collapse 2D `dp[m][n]` into a 1D rolling array of size `n`.",
        ],
        table: {
          caption: "Core Dynamic Programming Families",
          headers: ["DP Family", "State Definition", "Time / Space"],
          rows: [
            ["1D Linear (House Robber, Climbing Stairs)", "`dp[i]` = best over prefix `0..i`", "O(n) / O(1)"],
            ["Unbounded Knapsack (Coin Change)", "`dp[a]` = min coins / ways for amount `a`", "O(n * A) / O(A)"],
            ["0/1 Knapsack / Partition Equal Subset", "`dp[i][w]` -> 1D `dp[w]` iterated backwards", "O(n * W) / O(W)"],
            ["Two-Sequence 2D (LCS, Edit Distance)", "`dp[i][j]` = best on `s1[0..i-1]` & `s2[0..j-1]`", "O(m * n) / O(min(m, n))"],
            ["Longest Increasing Subsequence (LIS)", "DP O(n^2) OR Patience tails[] + Binary Search", "O(n log n) / O(n)"],
          ],
        },
      },
      {
        heading: "2. 1D Tabulation: Coin Change (Minimum Coins)",
        body: "Initialize `dp[1..amount]` to `amount + 1` (a safe sentinel infinity that never overflows when adding `+ 1`, unlike `Integer.MAX_VALUE`). For each amount `a`, try every coin `<= a`.",
        callout: {
          type: "example",
          title: "Dry-Run: coins = [1, 3, 4], amount = 6 (Why Greedy Fails!)",
          body: "Greedy picks 4 + 1 + 1 = 3 coins (WRONG!). DP fills: dp[0]=0, dp[1]=1, dp[2]=2, dp[3]=1, dp[4]=1, dp[5]=2 (4+1), dp[6] = min(dp[5]+1, dp[3]+1, dp[2]+1) = min(3, 2, 3) = 2 coins (3 + 3)!",
        },
        code: {
          language: "java",
          title: "CoinChange1D.java",
          snippet: `public int coinChange(int[] coins, int amount) {
  int INF = amount + 1; // safe sentinel: INF + 1 never overflows int
  int[] dp = new int[amount + 1];
  Arrays.fill(dp, INF);
  dp[0] = 0;

  for (int a = 1; a <= amount; a++) {
    for (int coin : coins) {
      if (coin <= a) {
        dp[a] = Math.min(dp[a], dp[a - coin] + 1);
      }
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}`,
        },
      },
      {
        heading: "3. 2D DP (Edit Distance) & O(n log n) LIS Optimization",
        body: "For Edit Distance (`word1` -> `word2`), `dp[i][j]` is the minimum edits between `word1[0..i-1]` and `word2[0..j-1]`. If chars match, inherit `dp[i-1][j-1]`; otherwise take `1 + min(delete, insert, replace)`.\n\nFor LIS, maintaining `tails[len]` = smallest possible tail value of any increasing subsequence of length `len + 1` stays sorted, letting us binary search in O(n log n) instead of O(n^2).",
        code: {
          language: "java",
          title: "EditDistanceAndLis.java",
          snippet: `// 1. 2D DP: Edit Distance (Levenshtein) — O(m * n) time, O(m * n) space
public int minDistance(String w1, String w2) {
  int m = w1.length(), n = w2.length();
  int[][] dp = new int[m + 1][n + 1];

  for (int i = 0; i <= m; i++) dp[i][0] = i; // delete all i chars
  for (int j = 0; j <= n; j++) dp[0][j] = j; // insert all j chars

  for (int i = 1; i <= m; i++) {
    for (int j = 1; j <= n; j++) {
      if (w1.charAt(i - 1) == w2.charAt(j - 1)) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(
            dp[i - 1][j - 1],                 // replace
            Math.min(dp[i - 1][j], dp[i][j - 1]) // delete / insert
        );
      }
    }
  }
  return dp[m][n];
}

// 2. O(n log n) Longest Increasing Subsequence (Patience Sorting)
public int lengthOfLIS(int[] nums) {
  int[] tails = new int[nums.length];
  int size = 0;
  for (int x : nums) {
    int lo = 0, hi = size;
    while (lo < hi) {
      int mid = lo + (hi - lo) / 2;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x;
    if (lo == size) size++;
  }
  return size;
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Overlapping Subproblems",
        definition:
          "The same subproblem state is reached repeatedly along different recursive paths, making caching profitable.",
      },
      {
        term: "Optimal Substructure",
        definition:
          "An optimal solution to the overall problem can be built directly from optimal solutions to its subproblems.",
      },
      {
        term: "Rolling Array",
        definition:
          "Compressing a 2D DP table to 1D by keeping only the previous row/column needed for the current transition.",
      },
    ],
    interviewScript:
      "\"I'll structure this with the 4-step DP framework: define `dp[i][j]` as the minimum edits for prefixes `w1[0..i-1]` and `w2[0..j-1]`, write the match/insert/delete/replace recurrence, seed row 0 and col 0 base cases, and note that since row `i` only reads row `i - 1`, we can compress space from O(m * n) down to O(min(m, n)).\"",
    interviewPitfalls: [
      "Initializing `dp[]` with `Integer.MAX_VALUE` and then computing `dp[a - coin] + 1`, which wraps around to `Integer.MIN_VALUE`!",
      "Iterating capacity FORWARDS in 1D 0/1 Knapsack—accidentally reuses the same item multiple times.",
      "Assuming the `tails[]` array in O(n log n) LIS is itself the actual subsequence—its LENGTH is exact, but earlier entries may have been overwritten.",
    ],
    quickCheck: [
      {
        question:
          "Why does 1D-compressed 0/1 Knapsack iterate capacity `w` BACKWARDS (`W` down to `weight[i]`), whereas Unbounded Knapsack (Coin Change) iterates FORWARDS?",
        options: [
          "Java loops are faster backwards",
          "Iterating backwards ensures `dp[w - weight[i]]` still reflects the PREVIOUS item row (using item i at most once); forwards allows reusing item i",
          "Backwards avoids negative indices",
          "They produce the exact same result",
        ],
        correctIndex: 1,
        explanation:
          "Backward iteration prevents newly updated states from the current item from feeding into larger capacities in the same outer pass.",
      },
      {
        question:
          "Why is `INF = amount + 1` safer than `Integer.MAX_VALUE` in `CoinChange1D`?",
        options: [
          "It uses less memory",
          "Adding `+ 1` to `Integer.MAX_VALUE` overflows to `-2147483648`, corrupting `Math.min()`",
          "Arrays.fill does not accept Integer.MAX_VALUE",
          "It makes the loop O(log n)",
        ],
        correctIndex: 1,
        explanation:
          "Since the worst-case coin count cannot exceed `amount` (using all 1-cent coins), `amount + 1` is an overflow-safe sentinel.",
      },
    ],
    linkedQuestionId: "alg-adv-dp-partition",
    references: [
      {
        label: "CP-Algorithms: Dynamic Programming Foundations",
        url: "https://cp-algorithms.com/dynamic_programming/intro-to-dp.html",
      },
    ],
  },

  // ===================== LESSON 15: GRAPH =====================
  {
    id: "lesson-alg-15-graph",
    track: "algorithms",
    level: "advanced",
    order: 15,
    title: "Graphs: BFS/DFS, Topological Sort, Dijkstra & Union-Find",
    subtitle:
      "Adjacency lists, shortest paths (unweighted & weighted), Kahn's DAG wave scheduling, and Disjoint Set Union",
    readMinutes: 12,
    summary:
      "Graphs generalize Trees by allowing cycles, multiple paths, and weighted edges. Mastering four core engines—BFS/DFS, Kahn's Topological Sort, Dijkstra's Shortest Path, and Union-Find (DSU)—covers 95%+ of senior and staff coding interview graph problems.",
    learningObjectives: [
      "Choose between Adjacency List O(V + E) and Adjacency Matrix O(V^2), and mark nodes visited ON ENQUEUE in BFS.",
      "Implement Kahn's BFS Topological Sort to count parallel build waves and detect directed cycles.",
      "Implement Dijkstra's Shortest Path with a Min-Heap and lazy stale-entry skipping for non-negative edge weights.",
      "Implement Union-Find (Disjoint Set Union) with path compression and union by rank for O(alpha(N)) ≈ O(1) connectivity.",
    ],
    intuition: {
      title: "Choose Your Graph Engine by Edge Weights and Connectivity Goal",
      body: "Think of a graph as a city road network. Need fewest hops (equal road lengths)? -> BFS expands in concentric distance rings. Need fastest route with varying travel times (non-negative)? -> Dijkstra always finalizes the closest unvisited intersection next. Need dependency ordering? -> Kahn's Topological Sort peels off 0-prerequisite nodes wave by wave. Just merging connected neighborhoods? -> Union-Find.",
    },
    visual: {
      id: "graph",
      title: "Weighted Directed Graph: BFS Layers & Dijkstra Relaxation",
      caption:
        "Unweighted BFS discovers nodes in strict hop order (d=0, 1, 2). With positive edge weights, Dijkstra pops the smallest tentative distance from a Min-Heap and relaxes outgoing edges whenever dist[u] + w < dist[v].",
    },
    keyTakeaways: [
      "Always mark nodes `visited` WHEN ENQUEUING in BFS (not when polling)—otherwise the same node gets enqueued exponentially many times!",
      "Kahn's BFS Topological Sort enqueues all 0-in-degree nodes; processing queue layers counts minimum parallel waves, and `processed < n` proves a cycle exists.",
      "Dijkstra requires NON-NEGATIVE edge weights (`w >= 0`). Skip stale heap entries via `if (d > dist[u]) continue;` -> O((V + E) log V).",
      "Union-Find with path compression + union by rank answers dynamic connectivity and undirected cycle checks in amortized O(alpha(V)) ≈ O(1).",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition Signals (The 4 Graph Engines)",
        body: "Match the prompt's graph properties directly to one of these four engines before writing boilerplate.",
        table: {
          caption: "Graph Algorithm Selection Matrix",
          headers: ["Prompt Cue", "Graph Engine", "Time / Space"],
          rows: [
            ["Shortest path in unweighted graph / grid / word ladder", "BFS (mark visited on enqueue)", "O(V + E) / O(V)"],
            ["Connected components, islands, flood fill, cycle in directed graph", "DFS (3-color: 0 unvisited, 1 visiting, 2 done)", "O(V + E) / O(V)"],
            ["Course schedule, parallel build waves, DAG ordering", "Kahn's BFS Topological Sort (in-degree)", "O(V + E) / O(V + E)"],
            ["Shortest path with positive edge weights / network delay", "Dijkstra (Min-Heap + lazy stale skip)", "O((V + E) log V) / O(V + E)"],
            ["Dynamic connectivity, redundant edge, Kruskal MST", "Union-Find (path compression + rank)", "O(E * alpha(V)) / O(V)"],
          ],
        },
      },
      {
        heading: "2. Kahn's BFS Topological Sort (Parallel Build Waves)",
        body: "Build an adjacency list (`prereq -> dependents`) and an `inDegree[]` array. Enqueue every node with `inDegree == 0`. Each BFS layer represents one parallel build wave; decrement each neighbor's `inDegree` and enqueue it as soon as it reaches 0. If `processed < n` at the end, a circular dependency exists.",
        callout: {
          type: "example",
          title: "Dry-Run: 4 targets, deps [1<-0], [2<-0], [3<-1], [3<-2]",
          body: "inDegree=[0,1,1,2]. Wave 1 queue=[0] -> process 0, inDegree=[0,0,0,2], enqueue 1 & 2. Wave 2 queue=[1,2] -> process 1 & 2, inDegree[3] drops 2->1->0, enqueue 3. Wave 3 queue=[3] -> process 3. processed=4 == n -> 3 waves total!",
        },
        code: {
          language: "java",
          title: "KahnTopologicalSort.java",
          snippet: `// deps[i] = [target, prereq] meaning prereq must finish before target
public int minBuildWaves(int n, int[][] deps) {
  List<List<Integer>> adj = new ArrayList<>(n);
  for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
  int[] inDegree = new int[n];

  for (int[] d : deps) {
    adj.get(d[1]).add(d[0]);
    inDegree[d[0]]++;
  }

  Deque<Integer> q = new ArrayDeque<>();
  for (int i = 0; i < n; i++) {
    if (inDegree[i] == 0) q.offer(i);
  }

  int waves = 0, processed = 0;
  while (!q.isEmpty()) {
    int layerSize = q.size();
    waves++;
    for (int i = 0; i < layerSize; i++) {
      int u = q.poll();
      processed++;
      for (int v : adj.get(u)) {
        if (--inDegree[v] == 0) q.offer(v);
      }
    }
  }
  return processed == n ? waves : -1; // -1 indicates a cycle
}`,
        },
      },
      {
        heading: "3. Dijkstra's Shortest Path & Union-Find (DSU)",
        body: "In Java, `PriorityQueue` has no O(log V) `decreaseKey()`, so we push a new `(newDist, v)` entry on relaxation and lazily ignore outdated entries with `if (d > dist[u]) continue;`.\n\nFor undirected connectivity or grouping accounts/networks, Union-Find compresses parent chains during `find()` and attaches shorter trees under taller ones via `rank[]`.",
        code: {
          language: "java",
          title: "DijkstraAndUnionFind.java",
          snippet: `// 1. Dijkstra's Shortest Path (adj.get(u) holds int[]{v, weight}, weight >= 0)
public int[] dijkstra(int n, List<List<int[]>> adj, int src) {
  int[] dist = new int[n];
  Arrays.fill(dist, Integer.MAX_VALUE);
  dist[src] = 0;

  PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
  pq.offer(new int[] { 0, src }); // {distance, node}

  while (!pq.isEmpty()) {
    int[] top = pq.poll();
    int d = top[0], u = top[1];
    if (d > dist[u]) continue; // lazy skip stale entry

    for (int[] edge : adj.get(u)) {
      int v = edge[0], w = edge[1];
      if (d + w < dist[v]) {
        dist[v] = d + w;
        pq.offer(new int[] { dist[v], v });
      }
    }
  }
  return dist;
}

// 2. Union-Find (DSU) with Path Compression & Union by Rank
class UnionFind {
  private final int[] parent, rank;
  int components;

  UnionFind(int n) {
    parent = new int[n];
    rank = new int[n];
    components = n;
    for (int i = 0; i < n; i++) parent[i] = i;
  }

  int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]); // path compression
    return parent[x];
  }

  boolean union(int a, int b) {
    int ra = find(a), rb = find(b);
    if (ra == rb) return false; // already connected (cycle!)
    if (rank[ra] < rank[rb]) parent[ra] = rb;
    else if (rank[ra] > rank[rb]) parent[rb] = ra;
    else { parent[rb] = ra; rank[ra]++; }
    components--;
    return true;
  }
}`,
        },
      },
    ],
    glossary: [
      {
        term: "DAG",
        definition:
          "Directed Acyclic Graph—a directed graph with no cycles, which always admits at least one valid topological ordering.",
      },
      {
        term: "Edge Relaxation",
        definition:
          "Updating `dist[v] = dist[u] + w` whenever the path through `u` improves the best known distance to `v`.",
      },
      {
        term: "Inverse Ackermann alpha(N)",
        definition:
          "Grows so slowly (<= 4 for all practical inputs up to 10^80) that Union-Find operations are effectively O(1) amortized.",
      },
    ],
    interviewScript:
      "\"Since dependencies form a directed graph and we want minimum parallel waves plus cycle detection, I'll run Kahn's BFS topological sort: build an adjacency list and in-degree counts, enqueue all 0-in-degree nodes, and process layer-by-layer in O(V + E) time. If `processed < n` when the queue empties, we know a cycle exists.\"",
    interviewPitfalls: [
      "Marking grid/graph nodes `visited` when POLLING from a BFS queue instead of when ENQUEUING—causes duplicate enqueues and TLE/MLE on grids!",
      "Running Dijkstra on a graph with negative edge weights—use Bellman-Ford O(V * E) instead.",
      "Using Union-Find on a DIRECTED graph to detect cycles—Union-Find only models undirected equivalence classes (use Kahn's BFS or 3-color DFS for directed cycles).",
    ],
    quickCheck: [
      {
        question:
          "In Kahn's BFS Topological Sort, how do you know the directed graph contains a cycle?",
        options: [
          "The queue starts with more than 1 node",
          "When the queue empties, the count of processed nodes is strictly less than total nodes N",
          "An edge weight is negative",
          "A node has in-degree > 1",
        ],
        correctIndex: 1,
        explanation:
          "Nodes inside (or downstream of) a cycle never have their in-degree drop to 0, so they are never enqueued and `processed < N`.",
      },
      {
        question:
          "Why does Java's Dijkstra implementation include `if (d > dist[u]) continue;` right after `pq.poll()`?",
        options: [
          "To handle negative weights",
          "Because PriorityQueue lacks O(log V) decreaseKey, older larger-distance entries remain in the heap and must be lazily skipped",
          "To stop after visiting 1 node",
          "To prevent NullPointerException",
        ],
        correctIndex: 1,
        explanation:
          "Lazy deletion keeps Dijkstra cleanly at O((V + E) log V) without calling O(V) `pq.remove()`.",
      },
    ],
    linkedQuestionId: "alg-int-topo-sort",
    references: [
      {
        label: "CP-Algorithms: Dijkstra's Algorithm (Sparse Graphs)",
        url: "https://cp-algorithms.com/graph/dijkstra_sparse.html",
      },
      {
        label: "CP-Algorithms: Disjoint Set Union (DSU)",
        url: "https://cp-algorithms.com/data_structures/disjoint_set_union.html",
      },
    ],
  },
];
