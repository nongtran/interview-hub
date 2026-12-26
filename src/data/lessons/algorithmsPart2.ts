import type { Lesson } from "../lessons";

export const ALGORITHMS_LESSONS_PART_2: Lesson[] = [
  // ===================== LESSON 7: LINKED LIST =====================
  {
    id: "lesson-alg-07-linked-list",
    track: "algorithms",
    level: "intermediate",
    order: 7,
    title: "Linked List, Pointer Reversal & O(1) LRU Cache",
    subtitle:
      "Dummy sentinel nodes, iterative reversal, Floyd's cycle detection, and Sentinel Doubly Linked List + HashMap",
    readMinutes: 10,
    summary:
      "Linked lists trade O(1) random indexing for O(1) node splicing once you hold a pointer. Interviews test pointer discipline under edge cases (head deletion, empty list, cycles) and pairing Doubly Linked Lists with HashMaps to build an O(1) LRU Cache.",
    learningObjectives: [
      "Eliminate head/tail null-branching bugs using dummy sentinel nodes.",
      "Reverse a singly linked list in-place in O(n) time and O(1) space without dropping references.",
      "Detect a cycle and locate its exact entry node using Floyd's Tortoise & Hare algorithm.",
      "Design an O(1) LRU Cache using a Sentinel Doubly Linked List + HashMap, plus explain concurrency and TTL extensions.",
    ],
    intuition: {
      title: "Train Cars Connected Only by Couplings",
      body: "You can't jump straight to car #50 without walking from car #1, but if you are already standing between car #4 and car #5, uncoupling and inserting a new car takes O(1) pointer rewires—no shifting required. Adding a permanent dummy 'engine' (head sentinel) and 'caboose' (tail sentinel) means you never write special-case null checks for the ends.",
    },
    visual: {
      id: "linked-list",
      title: "In-Place Pointer Reversal & Sentinel Doubly Linked List (LRU)",
      caption:
        "Save `next = curr.next` before reversing `curr.next = prev`. In LRU Cache, dummy HEAD and TAIL sentinels isolate unlink(node) and insertAfterHead(node) into 4 branchless pointer assignments.",
    },
    keyTakeaways: [
      "Always create a `ListNode dummy = new ListNode(0, head)` whenever the head itself might be removed, reordered, or merged.",
      "In-place reversal needs 3 pointers: save `next = curr.next`, flip `curr.next = prev`, advance `prev = curr`, `curr = next`.",
      "Floyd's Tortoise & Hare: slow moves +1, fast moves +2. When they meet, reset one pointer to `head` and move both +1—their next meeting point is the exact cycle entry.",
      "LRU Cache MUST store both `key` and `value` inside each DLL Node so tail eviction can call `map.remove(evicted.key)` in O(1).",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition Signals",
        body: "Most linked list interview bugs come from losing `curr.next` or mishandling single-node/empty lists. Pick the right pointer template immediately.",
        table: {
          caption: "Linked List Interview Patterns",
          headers: ["Prompt Cue", "Pointer Technique", "Time / Space"],
          rows: [
            ["Reverse whole list / K-group / sublist [m..n]", "prev / curr / next + dummy sentinel", "O(n) / O(1)"],
            ["Find middle, cycle detection, Kth from end", "Fast (+2) & Slow (+1) or K-gap pointers", "O(n) / O(1)"],
            ["Merge two/K sorted lists, remove nodes matching condition", "Dummy head + tail builder pointer", "O(n) / O(1)"],
            ["O(1) get/put with recency eviction (LRU / LFU)", "HashMap<K, Node> + Sentinel Doubly Linked List", "O(1) / O(capacity)"],
          ],
        },
      },
      {
        heading: "2. Iterative Reversal & Floyd's Cycle Detection",
        body: "Always verify the loop condition for fast-and-slow pointers: `while (fast != null && fast.next != null)` prevents NullPointerException on both even and odd length lists.",
        code: {
          language: "java",
          title: "ReverseAndCycle.java",
          snippet: `// 1. Iterative In-Place Reversal: O(n) time, O(1) space
public ListNode reverseList(ListNode head) {
  ListNode prev = null, curr = head;
  while (curr != null) {
    ListNode next = curr.next; // save before overwriting!
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}

// 2. Floyd's Tortoise & Hare: returns cycle entry node or null
public ListNode detectCycle(ListNode head) {
  ListNode slow = head, fast = head;
  while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) {
      // Distance from head to entry == distance from meeting point to entry
      ListNode entry = head;
      while (entry != slow) {
        entry = entry.next;
        slow = slow.next;
      }
      return entry;
    }
  }
  return null;
}`,
        },
      },
      {
        heading: "3. O(1) LRU Cache (Sentinel Doubly Linked List + HashMap)",
        body: "Isolate all pointer mutations into two tiny private helpers: `unlink(Node)` and `insertAfterHead(Node)`. Every `get()` and `put()` composes those two operations cleanly without a single null-pointer branch.\n\nIn senior interviews, expect a concurrency & TTL follow-up: `get()` mutates list order, so a `ReentrantReadWriteLock` read lock is UNSAFE! Mention sharded lock striping (like Caffeine/ConcurrentHashMap) and lazy TTL expiration on access + background sweep.",
        callout: {
          type: "example",
          title: "Dry-Run (capacity = 2)",
          body: "put(1,A) -> HEAD ⇄ [1:A] ⇄ TAIL | put(2,B) -> HEAD ⇄ [2:B] ⇄ [1:A] ⇄ TAIL | get(1) -> promotes 1: HEAD ⇄ [1:A] ⇄ [2:B] ⇄ TAIL | put(3,C) -> capacity exceeded, evict tail.prev ([2:B]), remove key 2 from map, insert [3:C] after HEAD.",
        },
        code: {
          language: "java",
          title: "LruCache.java",
          snippet: `class LRUCache {
  private static final class Node {
    int key, val;
    Node prev, next;
    Node(int k, int v) { key = k; val = v; }
  }

  private final int capacity;
  private final Map<Integer, Node> map = new HashMap<>();
  private final Node head = new Node(0, 0); // MRU sentinel
  private final Node tail = new Node(0, 0); // LRU sentinel

  public LRUCache(int capacity) {
    this.capacity = capacity;
    head.next = tail;
    tail.prev = head;
  }

  public int get(int key) {
    Node node = map.get(key);
    if (node == null) return -1;
    unlink(node);
    insertAfterHead(node);
    return node.val;
  }

  public void put(int key, int value) {
    Node existing = map.get(key);
    if (existing != null) {
      existing.val = value;
      unlink(existing);
      insertAfterHead(existing);
      return;
    }
    if (map.size() == capacity) {
      Node lru = tail.prev;
      unlink(lru);
      map.remove(lru.key);
    }
    Node fresh = new Node(key, value);
    insertAfterHead(fresh);
    map.put(key, fresh);
  }

  private void unlink(Node n) {
    n.prev.next = n.next;
    n.next.prev = n.prev;
  }

  private void insertAfterHead(Node n) {
    n.next = head.next;
    n.prev = head;
    head.next.prev = n;
    head.next = n;
  }
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Dummy Sentinel Node",
        definition:
          "Permanent placeholder head/tail node that eliminates edge-case null checks when mutating list boundaries.",
      },
      {
        term: "Floyd's Algorithm",
        definition:
          "Two-speed pointer traversal (1x vs 2x) that detects cycles in O(n) time and O(1) space.",
      },
      {
        term: "Lock Striping",
        definition:
          "Partitioning a cache into independent shards with per-shard locks to allow concurrent LRU reads/writes.",
      },
    ],
    interviewScript:
      "\"To guarantee strict O(1) get and put for the LRU Cache, I'll combine a HashMap<Key, Node> for O(1) lookup with a doubly linked list guarded by dummy head and tail sentinels. Storing the key inside each node lets me evict tail.prev and remove it from the HashMap in O(1) with zero null-check branches.\"",
    interviewPitfalls: [
      "Forgetting to store `key` inside the LRU Node—you cannot remove the evicted tail from the HashMap in O(1) without `lru.key`.",
      "Using a ReentrantReadWriteLock read lock for LRU `get()`—`get()` mutates linked-list pointers, causing a data race!",
      "Checking `while (fast.next != null)` without `fast != null` first in Floyd's algorithm, throwing NullPointerException on even-length lists.",
    ],
    quickCheck: [
      {
        question:
          "Why does each Node in an LRU Cache doubly linked list need to store both `key` and `value`?",
        options: [
          "To keep keys sorted alphabetically",
          "So when evicting tail.prev at capacity, you know which key to delete from the HashMap in O(1)",
          "Because HashMap cannot hold Node references",
          "To allow binary search on the linked list",
        ],
        correctIndex: 1,
        explanation:
          "Eviction accesses the least-recently-used node via `tail.prev`; storing `key` on the node lets you immediately call `map.remove(lru.key)` in O(1).",
      },
      {
        question:
          "Why is using a `ReentrantReadWriteLock`'s READ lock inside `LRUCache.get()` a concurrency bug?",
        options: [
          "Read locks are slower than synchronized",
          "Because `get()` mutates the doubly linked list by moving the accessed node to the head, creating concurrent pointer corruption",
          "HashMap forbids concurrent reads",
          "Java does not support ReadWriteLock on generics",
        ],
        correctIndex: 1,
        explanation:
          "Even though `get()` is logically a read, LRU promotion writes `prev`/`next` pointers—requiring exclusive locking or sharded lock striping.",
      },
    ],
    linkedQuestionId: "alg-int-lru-cache",
    references: [
      {
        label: "Caffeine High-Performance Java Cache Design",
        url: "https://github.com/ben-manes/caffeine/wiki/Design",
      },
    ],
  },

  // ===================== LESSON 8: SLIDING WINDOW =====================
  {
    id: "lesson-alg-08-sliding-window",
    track: "algorithms",
    level: "intermediate",
    order: 8,
    title: "Sliding Window Invariants (Fixed & Variable Windows)",
    subtitle:
      "Converting O(n^2) subarray/substring scans into O(n) single-pass solutions with incremental state",
    readMinutes: 9,
    summary:
      "Sliding Window specializes Two Pointers for contiguous subarrays and substrings. Master both Fixed-Size and Variable-Size expand/shrink invariants, Minimum Window Substring's need/have counter, and the unbounded stream follow-up.",
    learningObjectives: [
      "Identify when a contiguous subarray/substring problem satisfies Sliding Window monotonicity.",
      "Maintain exact incremental window state (frequency map, distinct count, or matched count) in O(1) per pointer move.",
      "Implement Longest Substring with At Most K Distinct Characters and Minimum Window Substring cleanly.",
      "Adapt the algorithm for an unbounded character stream using an access-ordered LinkedHashMap.",
    ],
    intuition: {
      title: "A Magnifying Glass Gliding Across an Array",
      body: "Instead of re-counting every character from scratch for every start/end pair, slide the right edge forward by one to absorb the incoming element, then slide the left edge forward just enough to restore validity. Because both edges move strictly right, each element enters once and leaves at most once (<= 2n steps = O(n)).",
    },
    visual: {
      id: "sliding-window",
      title: "Variable-Size Sliding Window: Expand Right, Shrink Left",
      caption:
        "Right pointer expands the window and updates state in O(1); Left pointer shrinks only while the window violates the constraint (or while valid in min-window problems).",
    },
    keyTakeaways: [
      "Max-length window template: expand right -> `while (invalid)` shrink left -> update `best = max(best, right - left + 1)`.",
      "Min-length window template: expand right -> `while (valid)` update `best` AND shrink left to tighten.",
      "Remove zero-count keys immediately from `freq` HashMap so `freq.size()` accurately tracks distinct character count.",
      "For an unbounded stream where `s.charAt(left)` is unavailable, store each char's LAST seen index in a `LinkedHashMap` (accessOrder=true) to evict the oldest last-seen index in O(1).",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition Signals",
        body: "Sliding Window applies whenever you optimize a contiguous subarray/substring AND expanding/shrinking changes validity monotonically (e.g., character counts or non-negative sums).",
        table: {
          caption: "Fixed vs Variable Sliding Window Templates",
          headers: ["Prompt Cue", "Window Strategy", "Time / Space"],
          rows: [
            ["Max/avg sum of every subarray of exact length k", "Fixed Window: add A[r], remove A[r - k]", "O(n) / O(1)"],
            ["Longest substring with <= K distinct / no repeats", "Variable Max: shrink `while (invalid)`", "O(n) / O(min(n, k, alphabet))"],
            ["Shortest substring containing all chars of pattern t", "Variable Min: tighten `while (valid)`", "O(n + m) / O(alphabet)"],
            ["Subarray sum == K WITH negative numbers", "NOT Sliding Window -> use Prefix Sum + HashMap", "O(n) / O(n)"],
          ],
        },
      },
      {
        heading: "2. Fixed Window & Variable Max Window (At Most K Distinct)",
        body: "Maintain a frequency map over `s[left..right]`. After adding `s[right]`, advance `left` until `freq.size() <= k`, deleting any key whose count drops to 0. Then update `best`.",
        callout: {
          type: "example",
          title: "Dry-Run: s = \"eceba\", k = 2",
          body: "r=0 ('e'): {e:1}, best=1 | r=1 ('c'): {e:1,c:1}, best=2 | r=2 ('e'): {e:2,c:1}, best=3 (\"ece\") | r=3 ('b'): {e:2,c:1,b:1} size 3>2 -> shrink l=0 ('e'->1), l=1 ('c'->0 removed!) -> {e:1,b:1}, window \"eb\" len 2 | r=4 ('a'): shrink to \"ba\". Max len = 3.",
        },
        code: {
          language: "java",
          title: "LongestKDistinctWindow.java",
          snippet: `// 1. Fixed-Size Window: max sum of length k
public int maxSumFixedWindow(int[] nums, int k) {
  int sum = 0, best = Integer.MIN_VALUE;
  for (int r = 0; r < nums.length; r++) {
    sum += nums[r];
    if (r >= k) sum -= nums[r - k];
    if (r >= k - 1) best = Math.max(best, sum);
  }
  return best;
}

// 2. Variable-Size Window: longest substring with <= k distinct chars
public int lengthOfLongestSubstringKDistinct(String s, int k) {
  if (k == 0 || s.isEmpty()) return 0;
  Map<Character, Integer> freq = new HashMap<>();
  int left = 0, best = 0;

  for (int right = 0; right < s.length(); right++) {
    char c = s.charAt(right);
    freq.merge(c, 1, Integer::sum);

    while (freq.size() > k) {
      char out = s.charAt(left++);
      if (freq.merge(out, -1, Integer::sum) == 0) {
        freq.remove(out);
      }
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
        },
      },
      {
        heading: "3. Variable Min Window (Minimum Window Substring) & Stream Follow-Up",
        body: "For Minimum Window Substring, track how many characters are still needed (`missing`). Expand `right` until `missing == 0`, then shrink `left` while `missing == 0`, recording the tightest `[bestStart, bestLen]`.\n\nUnbounded Stream Follow-Up: if characters arrive as a stream and you cannot retain `s` to index `s.charAt(left)`, store each character's last-seen index in an access-ordered `LinkedHashMap<Character, Integer>`. When size exceeds `k`, evict the head entry (smallest last-seen index) in O(1) and jump `left = evictedIdx + 1`.",
        code: {
          language: "java",
          title: "MinWindowSubstring.java",
          snippet: `public String minWindow(String s, String t) {
  int[] need = new int[128];
  for (char c : t.toCharArray()) need[c]++;

  int missing = t.length();
  int left = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;

  for (int right = 0; right < s.length(); right++) {
    char c = s.charAt(right);
    if (need[c] > 0) missing--;
    need[c]--;

    // Window is valid: tighten left edge as much as possible
    while (missing == 0) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      char out = s.charAt(left++);
      need[out]++;
      if (need[out] > 0) missing++;
    }
  }
  return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Window Invariant",
        definition:
          "The validity predicate maintained over [left..right] after each shrink phase (e.g., distinctCount <= k).",
      },
      {
        term: "Access-Ordered LinkedHashMap",
        definition:
          "Java map that moves accessed/updated keys to the tail in O(1), keeping the oldest last-seen key at the head.",
      },
    ],
    interviewScript:
      "\"I'll maintain a frequency map over the active window s[left..right]. Each character is added once by right and removed at most once by left—guaranteeing O(n) time and O(min(n, k, alphabet)) space. If the input arrives as an unbounded stream, I can track each character's last-seen index in an access-ordered LinkedHashMap and evict the minimum index in O(1).\"",
    interviewPitfalls: [
      "Leaving keys with count 0 inside the HashMap, which breaks `freq.size()` checks.",
      "Forgetting edge cases aloud: k = 0, empty string, t longer than s, and Unicode vs 128-ASCII arrays.",
      "Claiming space complexity is blindly O(n) instead of O(min(n, k, alphabetSize)).",
    ],
    quickCheck: [
      {
        question:
          "Why is the nested `while`-loop inside a sliding window still O(n) overall time complexity?",
        options: [
          "Because HashMap lookups are O(log n)",
          "Because `left` moves monotonically forward and can increment at most n times across the entire execution",
          "Because `right` skips invalid characters",
          "Because Java optimizes nested loops to O(1)",
        ],
        correctIndex: 1,
        explanation:
          "Both `left` and `right` travel from 0 to n - 1 without moving backward, capping total pointer transitions at 2n.",
      },
      {
        question:
          "How does Minimum Window Substring's `while` loop differ from Longest Substring with At Most K Distinct?",
        options: [
          "Minimum Window shrinks while the window is VALID (to tighten length); Longest Window shrinks while the window is INVALID (to restore validity)",
          "Minimum Window moves `right` backwards",
          "Longest Window requires sorting first",
          "There is no difference",
        ],
        correctIndex: 0,
        explanation:
          "Maximizing length expands freely and repairs invalidity; minimizing length tightens while validity holds.",
      },
    ],
    linkedQuestionId: "alg-basic-sliding-window",
    references: [
      {
        label: "Java 21 LinkedHashMap (Access-Order Mode)",
        url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html",
      },
    ],
  },

  // ===================== LESSON 9: BINARY SEARCH =====================
  {
    id: "lesson-alg-09-binary-search",
    track: "algorithms",
    level: "intermediate",
    order: 9,
    title: "Binary Search & Binary Search on Answer Spaces",
    subtitle:
      "Overflow-safe boundary templates, rotated sorted arrays, and monotonic feasibility checks in O(n log(Range))",
    readMinutes: 10,
    summary:
      "Binary Search is far broader than finding a number in a sorted array—any search space where a predicate flips monotonically from false to true (false, false, ..., true, true) can be solved in O(log Range) evaluations, often beating O(n^2 * K) DP.",
    learningObjectives: [
      "Master the bug-free lower-bound (`first true`) binary search template with overflow-safe `lo + (hi - lo) / 2`.",
      "Search a rotated sorted array in O(log n) by identifying which half is strictly sorted.",
      "Recognize 'minimize the maximum' / 'maximize the minimum' prompts as Binary Search on Answer Spaces.",
      "Avoid off-by-one infinite loops when choosing `lo = mid + 1` vs `hi = mid`.",
    ],
    intuition: {
      title: "Any Monotonic Boundary Can Be Halved in O(log Range)",
      body: "Whether you're searching a sorted array, a rotated array, or candidate shipping capacities from [maxWeight .. totalWeight], if `feasible(x)` is false for every x < ans and true for every x >= ans, each probe eliminates HALF of all remaining candidates—covering 10^9 values in just 30 probes.",
    },
    visual: {
      id: "binary-search",
      title: "Halving a Sorted Space with lo / mid / hi",
      caption:
        "Each comparison discards half of the active interval (N -> N/2 -> N/4), converging in at most ceil(log2 N) probes. Always compute mid = lo + (hi - lo) / 2 to avoid integer overflow.",
    },
    keyTakeaways: [
      "Always compute `mid = lo + (hi - lo) / 2` (and use `long` when bounds are sums of job weights).",
      "Lower-bound (`first >= target` / `first feasible`) template: `while (lo < hi)` -> if `ok(mid)` set `hi = mid`, else `lo = mid + 1`; return `lo`.",
      "In a rotated sorted array with unique elements, at least ONE of `[lo..mid]` or `[mid..hi]` is guaranteed sorted—check whether `target` falls inside that sorted half.",
      "Whenever asked to minimize the maximum workload/capacity/latency across K partitions, test if an O(n) greedy `feasible(limit)` check exists -> O(n log(Sum)) beats O(n^2 * K) DP.",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition Signals",
        body: "Look past sorted arrays—any monotonic feasibility curve is a Binary Search problem in disguise.",
        table: {
          caption: "Binary Search Interview Variants",
          headers: ["Prompt Cue", "Template / Strategy", "Time / Space"],
          rows: [
            ["First/last occurrence, insert position in sorted array", "Lower-bound (`lo < hi`, `hi = mid` / `lo = mid + 1`)", "O(log n) / O(1)"],
            ["Search or find min in rotated sorted array", "Identify sorted half `[lo..mid]` vs `[mid..hi]`", "O(log n) / O(1)"],
            ["Minimize max workload / capacity / eating speed across K partitions", "Binary Search on Answer `[max, sum]` + O(n) greedy", "O(n log(Sum)) / O(1)"],
            ["Find peak element in unsorted array", "Compare `nums[mid]` vs `nums[mid + 1]` (follow uphill)", "O(log n) / O(1)"],
          ],
        },
      },
      {
        heading: "2. Lower-Bound Template & Rotated Sorted Array",
        body: "Memorize ONE clean boundary template (`while (lo < hi)`) so you never fight infinite loops. When `mid` rounds down (`lo + (hi - lo) / 2`), pair `hi = mid` with `lo = mid + 1` so the interval strictly shrinks on every step.",
        code: {
          language: "java",
          title: "LowerBoundAndRotated.java",
          snippet: `// 1. Lower Bound: first index i in [0..n] where nums[i] >= target
public int lowerBound(int[] nums, int target) {
  int lo = 0, hi = nums.length; // note hi = n (half-open [lo, hi))
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] >= target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

// 2. Search in Rotated Sorted Array (distinct values)
public int searchRotated(int[] nums, int target) {
  int lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;

    if (nums[lo] <= nums[mid]) { // Left half [lo..mid] is sorted
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else { // Right half [mid..hi] is sorted
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
        },
      },
      {
        heading: "3. Binary Search on Answer Spaces (Minimize Max Workload)",
        body: "Suppose you must split contiguous `jobs[]` across `workers` to minimize the maximum load on any worker. Instead of O(n^2 * K) DP, binary search candidate limit `X` in `[max(jobs), sum(jobs)]` and greedily pack jobs into workers in O(n) to verify whether `<= workers` suffice.",
        callout: {
          type: "example",
          title: "Dry-Run: jobs = [7, 2, 5, 10, 8], workers = 2",
          body: "Bounds: lo = max(jobs) = 10, hi = sum(jobs) = 32. mid=21: pack [7,2,5] (14), [10,8] (18) -> 2 workers (feasible! hi=21). mid=15: [7,2,5] (14), [10], [8] -> 3 workers (no, lo=16). mid=18: [7,2,5] (14), [10,8] (18) -> 2 workers (feasible! hi=18). Converges to answer = 18.",
        },
        code: {
          language: "java",
          title: "BinarySearchOnAnswer.java",
          snippet: `public long minimizeMaxWorkload(int[] jobs, int workers) {
  long lo = 0, hi = 0;
  for (int j : jobs) {
    lo = Math.max(lo, j);
    hi += j;
  }

  while (lo < hi) {
    long mid = lo + (hi - lo) / 2;
    if (canFinish(jobs, workers, mid)) {
      hi = mid; // feasible: try a tighter limit
    } else {
      lo = mid + 1; // infeasible: need a larger limit
    }
  }
  return lo;
}

private boolean canFinish(int[] jobs, int workers, long limit) {
  int used = 1;
  long currentLoad = 0;
  for (int j : jobs) {
    if (currentLoad + j > limit) {
      used++;
      currentLoad = j;
      if (used > workers) return false;
    } else {
      currentLoad += j;
    }
  }
  return true;
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Monotonic Predicate",
        definition:
          "A boolean function f(x) that transitions at most once (e.g., false..false, true..true), enabling binary search over x.",
      },
      {
        term: "Lower Bound",
        definition:
          "The smallest index or value satisfying a condition (>= target or feasible == true).",
      },
    ],
    interviewScript:
      "\"Because feasibility is monotonic—if we can finish within max load X, we can certainly finish within X + 1—I can binary search the answer space [max(jobs), sum(jobs)] using long bounds and verify each candidate with a single O(n) greedy pass. That achieves O(n log(sum)) time and O(1) space, vastly outperforming O(n^2 * K) DP.\"",
    interviewPitfalls: [
      "Writing `(lo + hi) / 2` with `int`—overflows when `lo + hi > Integer.MAX_VALUE` (famous JDK `Arrays.binarySearch` bug!).",
      "Setting `lo = mid` with floor-rounded `mid = lo + (hi - lo) / 2`—causes an infinite loop when `hi == lo + 1`.",
      "Setting `lo = 0` instead of `lo = max(jobs)` in workload partitioning—allows a single job to exceed `limit`.",
    ],
    quickCheck: [
      {
        question:
          "In a `while (lo < hi)` loop using `mid = lo + (hi - lo) / 2`, which branch causes an infinite loop when `lo = 4, hi = 5`?",
        options: [
          "`hi = mid` paired with `lo = mid + 1`",
          "`lo = mid` paired with `hi = mid - 1`",
          "`lo = mid + 1` paired with `hi = mid - 1`",
          "None of them",
        ],
        correctIndex: 1,
        explanation:
          "When lo=4, hi=5, floor division gives mid=4; setting `lo = mid` leaves lo=4, hi=5 forever. If you need `lo = mid`, round mid UP: `lo + (hi - lo + 1) / 2`.",
      },
      {
        question:
          "When is Binary Search on the Answer superior to Dynamic Programming for contiguous task partitioning?",
        options: [
          "Never—DP is always faster",
          "When jobs have non-negative weights and the feasibility check is monotonic, dropping O(N^2 * K) time & O(N * K) space to O(N log(Sum)) time & O(1) space",
          "Only when K = 1",
          "Only when the input array is already sorted",
        ],
        correctIndex: 1,
        explanation:
          "Greedy verification runs in O(N) with O(1) space, and log2(Sum) is tiny (<= 60 for 64-bit sums).",
      },
    ],
    linkedQuestionId: "alg-int-binary-search",
    references: [
      {
        label: "Google Research: Extra, Extra - Read All About It (Binary Search Overflow Bug)",
        url: "https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/",
      },
    ],
  },

  // ===================== LESSON 10: TREE =====================
  {
    id: "lesson-alg-10-tree",
    track: "algorithms",
    level: "intermediate",
    order: 10,
    title: "Trees, BSTs, Traversals (DFS/BFS) & Prefix Trie",
    subtitle:
      "Top-down vs bottom-up DFS, level-order BFS, BST range validation, Lowest Common Ancestor, and Trie",
    readMinutes: 11,
    summary:
      "Trees unite Linked List pointer structures with Binary Search's hierarchical divide-and-conquer. Almost every tree problem boils down to choosing between Top-Down DFS (passing bounds/state down), Bottom-Up DFS (aggregating child results up), Level-Order BFS, or a Prefix Trie.",
    learningObjectives: [
      "Distinguish Preorder, Inorder (sorted for BST!), Postorder DFS, and Level-Order BFS use cases.",
      "Validate a Binary Search Tree correctly by passing `(min, max)` range bounds top-down.",
      "Compute Lowest Common Ancestor (LCA) and Tree Diameter cleanly with bottom-up postorder DFS.",
      "Implement a compact Prefix Trie supporting O(L) insert, search, and prefix matching.",
    ],
    intuition: {
      title: "Every Tree Node Is the Root of a Smaller Identical Tree",
      body: "Ask two questions on any tree problem: (1) Does a child need information from its ancestors? -> pass state TOP-DOWN (e.g., BST min/max bounds, path sum). (2) Does a parent need results computed from both subtrees? -> aggregate BOTTOM-UP (e.g., height, diameter, LCA). Need shortest depth or level snapshots? -> use BFS with a queue.",
    },
    visual: {
      id: "tree",
      title: "Binary Search Tree Invariant, BFS Levels & DFS Orders",
      caption:
        "Every node in the left subtree is strictly < root and every node in the right subtree is strictly > root. Inorder DFS visits BST nodes in sorted ascending order; BFS visits one depth band at a time.",
    },
    keyTakeaways: [
      "BST validation MUST check full subtree bounds `(min, max)`—checking only `left.val < node.val < right.val` misses deep violations!",
      "Inorder traversal (Left -> Root -> Right) of a valid BST yields strictly sorted keys.",
      "Level-order BFS snapshots `int size = queue.size()` at the start of each level so you process exactly one depth layer per outer iteration.",
      "A Trie stores strings character-by-character along edges, enabling O(L) prefix queries independent of dictionary size N.",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition Signals",
        body: "Identify the traversal direction (top-down, bottom-up, or level-by-level) before writing a single line.",
        table: {
          caption: "Tree & Trie Interview Patterns",
          headers: ["Prompt Cue", "Traversal / Structure", "Time / Space"],
          rows: [
            ["Validate BST, root-to-leaf path sum, serialize", "Top-Down Preorder DFS (pass bounds/state)", "O(n) / O(h)"],
            ["Height, Diameter, Balanced Check, LCA", "Bottom-Up Postorder DFS (return child info)", "O(n) / O(h)"],
            ["Kth smallest in BST, sorted BST iterator", "Inorder DFS (Left -> Root -> Right)", "O(n) / O(h)"],
            ["Right-side view, zigzag levels, min depth", "Level-Order BFS (`ArrayDeque` + layer size)", "O(n) / O(w)"],
            ["Autocomplete, prefix search, Word Search II", "Prefix Trie (`TrieNode[26]` + `isWord`)", "O(L) per op / O(chars)"],
          ],
        },
      },
      {
        heading: "2. Top-Down BST Validation & Level-Order BFS",
        body: "Use `long` bounds (`Long.MIN_VALUE`, `Long.MAX_VALUE`) when validating BST nodes so `Integer.MIN_VALUE` and `Integer.MAX_VALUE` node values are handled cleanly without boundary bugs.",
        callout: {
          type: "example",
          title: "Dry-Run: Why Local Parent-Child Comparison Fails BST Validation",
          body: "Consider `root=5`, `root.right=7`, `root.right.left=4`. Locally `4 < 7` looks valid, yet `4` sits in the right subtree of `5` (`4 <= 5` violates BST!). Passing `(min=5, max=7)` top-down catches `4 <= min` immediately in O(1).",
        },
        code: {
          language: "java",
          title: "ValidateBstAndBfs.java",
          snippet: `// 1. Top-Down BST Validation with strict (min, max) bounds
public boolean isValidBST(TreeNode root) {
  return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
}

private boolean valid(TreeNode node, long min, long max) {
  if (node == null) return true;
  if (node.val <= min || node.val >= max) return false;
  return valid(node.left, min, node.val)
      && valid(node.right, node.val, max);
}

// 2. Level-Order BFS (returns values grouped by depth)
public List<List<Integer>> levelOrder(TreeNode root) {
  List<List<Integer>> levels = new ArrayList<>();
  if (root == null) return levels;

  Deque<TreeNode> q = new ArrayDeque<>();
  q.offer(root);
  while (!q.isEmpty()) {
    int size = q.size(); // lock current layer width
    List<Integer> layer = new ArrayList<>(size);
    for (int i = 0; i < size; i++) {
      TreeNode cur = q.poll();
      layer.add(cur.val);
      if (cur.left != null) q.offer(cur.left);
      if (cur.right != null) q.offer(cur.right);
    }
    levels.add(layer);
  }
  return levels;
}`,
        },
      },
      {
        heading: "3. Bottom-Up LCA & Prefix Trie",
        body: "In Lowest Common Ancestor, each recursive call returns either `p`, `q`, their LCA, or `null`. If BOTH left and right subtrees return non-null, the current node is the split point (the LCA)!\n\nFor prefix-heavy string lookups (autocomplete, spell-check, Word Search II), a Trie avoids hashing every prefix and prunes dead branches immediately.",
        code: {
          language: "java",
          title: "LcaAndTrie.java",
          snippet: `// 1. Bottom-Up Lowest Common Ancestor in a Binary Tree: O(n) time, O(h) space
public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
  if (root == null || root == p || root == q) return root;
  TreeNode left = lowestCommonAncestor(root.left, p, q);
  TreeNode right = lowestCommonAncestor(root.right, p, q);
  if (left != null && right != null) return root; // p and q split across subtrees
  return left != null ? left : right;
}

// 2. Compact Prefix Trie for lowercase 'a'..'z'
class Trie {
  private static final class TrieNode {
    TrieNode[] next = new TrieNode[26];
    boolean isWord;
  }

  private final TrieNode root = new TrieNode();

  public void insert(String word) {
    TrieNode cur = root;
    for (int i = 0; i < word.length(); i++) {
      int idx = word.charAt(i) - 'a';
      if (cur.next[idx] == null) cur.next[idx] = new TrieNode();
      cur = cur.next[idx];
    }
    cur.isWord = true;
  }

  public boolean search(String word) {
    TrieNode node = findNode(word);
    return node != null && node.isWord;
  }

  public boolean startsWith(String prefix) {
    return findNode(prefix) != null;
  }

  private TrieNode findNode(String s) {
    TrieNode cur = root;
    for (int i = 0; i < s.length(); i++) {
      cur = cur.next[s.charAt(i) - 'a'];
      if (cur == null) return null;
    }
    return cur;
  }
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Tree Height (h)",
        definition:
          "Longest root-to-leaf path: O(log n) for balanced trees, O(n) for skewed degenerate trees (affects DFS stack space).",
      },
      {
        term: "Trie (Prefix Tree)",
        definition:
          "N-ary tree where each edge represents a character, allowing O(L) prefix matching independent of word count.",
      },
    ],
    interviewScript:
      "\"I'll solve BST validation with top-down DFS passing strict (min, max) long bounds so we verify every descendant against all ancestor constraints in O(n) time and O(h) stack space—where h is O(log n) balanced and O(n) worst-case skewed.\"",
    interviewPitfalls: [
      "Validating a BST by checking only `node.left.val < node.val < node.right.val`—misses cases where a right-left grandchild violates an ancestor bound.",
      "Stating DFS space complexity is always O(log n)—always clarify O(h), which is O(n) on a skewed tree.",
      "Forgetting to snapshot `int size = q.size()` before the inner loop in Level-Order BFS.",
    ],
    quickCheck: [
      {
        question:
          "Why is checking `node.left.val < node.val && node.right.val > node.val` insufficient to validate a Binary Search Tree?",
        options: [
          "It fails on empty trees",
          "A node deep in the right subtree could still be smaller than the root, violating the global BST invariant",
          "It runs in O(n^2) time",
          "BSTs allow duplicate keys on both sides",
        ],
        correctIndex: 1,
        explanation:
          "Every node in the right subtree—not just the immediate right child—must be strictly greater than all ancestors to its left.",
      },
      {
        question:
          "What is the time complexity of `startsWith(prefix)` on a Trie for a prefix of length L, given N stored words?",
        options: ["O(N * L)", "O(N log L)", "O(L)", "O(log N)"],
        correctIndex: 2,
        explanation:
          "Trie traversal follows at most L child pointers—completely independent of the number of words N.",
      },
    ],
    linkedQuestionId: "alg-int-tree",
    references: [
      {
        label: "Visualgo: Binary Search Tree & Traversals",
        url: "https://visualgo.net/en/bst",
      },
    ],
  },

  // ===================== LESSON 11: RECURSION =====================
  {
    id: "lesson-alg-11-recursion",
    track: "algorithms",
    level: "intermediate",
    order: 11,
    title: "Recursion, Call Stack & Divide and Conquer",
    subtitle:
      "Base cases, recurrence relations, Master Theorem intuition, binary exponentiation, and stack-safe iteration",
    readMinutes: 9,
    summary:
      "Recursion is the bridge from Trees into Backtracking, Dynamic Programming, and Graph DFS. Understanding call-stack frames, recurrence trees, Divide & Conquer, and when to convert recursion to an explicit stack prevents both wrong answers and production StackOverflowErrors.",
    learningObjectives: [
      "Design any recursive function cleanly via Base Case + Trust the Recursive Leap of Faith + Combine Step.",
      "Analyze recursive time and stack-space complexity using recursion trees and Master Theorem intuition.",
      "Implement O(log n) Binary Exponentiation (`myPow`) safely handling `Integer.MIN_VALUE` exponent negation.",
      "Convert deep recursive traversals into heap-allocated iterative `ArrayDeque` loops to prevent JVM StackOverflowError.",
    ],
    intuition: {
      title: "Every Recursive Call Pushes a Sticky Note Onto the Call Stack",
      body: "Each call freezes its local variables and return address on the JVM thread stack, delegates a strictly smaller subproblem, and resumes when the child returns. Total stack memory equals the MAXIMUM DEPTH of the recursion tree (not total number of calls!).",
    },
    visual: {
      id: "recursion",
      title: "Call Stack Growth & Return-Value Unwinding",
      caption:
        "Each recursive call pushes a frame until hitting the base case, then unwinds return values upward. Halving the input each step (Binary Exponentiation) keeps stack depth at O(log n).",
    },
    keyTakeaways: [
      "Space complexity of recursion = O(max recursion depth) on the call stack, even if you allocate zero arrays.",
      "Master Theorem intuition: T(n) = a * T(n/b) + O(n^d) -> Merge Sort (a=2, b=2, d=1) = O(n log n); Binary Search (a=1, b=2, d=0) = O(log n).",
      "Java's JVM does NOT perform Tail Call Optimization (TCO)—a tail-recursive function of depth 100,000 will still throw `StackOverflowError`!",
      "When recursion depth can reach 10^5+ (skewed trees, deep graphs), convert recursion to an explicit `ArrayDeque` on the Heap.",
    ],
    sections: [
      {
        heading: "1. Recurrence Analysis & Pattern Signals",
        body: "Always state both time complexity (total work across the recursion tree) and stack space complexity (maximum tree height).",
        table: {
          caption: "Common Recurrence Relations in Interviews",
          headers: ["Recurrence", "Time", "Stack Space", "Canonical Example"],
          rows: [
            ["T(n) = T(n/2) + O(1)", "O(log n)", "O(log n)", "Binary Search, Fast Exponentiation pow(x, n)"],
            ["T(n) = 2T(n/2) + O(n)", "O(n log n)", "O(log n)", "Merge Sort, Count Inversions"],
            ["T(n) = T(n-1) + O(1)", "O(n)", "O(n)", "Linked list / skewed tree recursion"],
            ["T(n) = 2T(n-1) + O(1)", "O(2^n)", "O(n)", "Unmemoized Fibonacci, Subsets"],
          ],
        },
      },
      {
        heading: "2. Fast Exponentiation (Binary Divide & Conquer)",
        body: "Computing `x^n` naively takes O(n) multiplications. Using `x^n = (x^(n/2))^2` halves `n` every call -> O(log n) time and O(log n) stack space.\n\nWatch out for `n = Integer.MIN_VALUE` (-2,147,483,648): negating `-n` as an `int` overflows! Cast `long exp = n` first.",
        callout: {
          type: "example",
          title: "Dry-Run: pow(2.0, 10)",
          body: "pow(2,10) -> half = pow(2,5) -> half = pow(2,2) -> half = pow(2,1) -> half = pow(2,0)=1. Unwind: pow(2,1)=1*1*2=2 -> pow(2,2)=2*2=4 -> pow(2,5)=4*4*2=32 -> pow(2,10)=32*32=1024.",
        },
        code: {
          language: "java",
          title: "FastPowerRecursion.java",
          snippet: `public double myPow(double x, int n) {
  long exp = n; // widen to long so -Integer.MIN_VALUE never overflows
  if (exp < 0) {
    x = 1.0 / x;
    exp = -exp;
  }
  return fastPow(x, exp);
}

private double fastPow(double x, long exp) {
  if (exp == 0) return 1.0;
  double half = fastPow(x, exp / 2);
  return (exp % 2 == 0) ? half * half : half * half * x;
}`,
        },
      },
      {
        heading: "3. Eliminating StackOverflowError (Explicit Stack Conversion)",
        body: "In production Java services (default thread stack ~1MB ≈ ~5,000–10,000 frames), deep recursion on skewed trees or large graphs crashes with `StackOverflowError`. Simulating the call stack with an explicit `ArrayDeque` moves state onto the multi-GB Heap.",
        code: {
          language: "java",
          title: "IterativeInorderStack.java",
          snippet: `// Iterative Inorder Traversal: O(n) time, O(h) heap space (zero call-stack risk)
public List<Integer> inorderIterative(TreeNode root) {
  List<Integer> res = new ArrayList<>();
  Deque<TreeNode> stack = new ArrayDeque<>();
  TreeNode curr = root;

  while (curr != null || !stack.isEmpty()) {
    while (curr != null) {
      stack.push(curr);
      curr = curr.left; // mimic recursive left descent
    }
    curr = stack.pop();
    res.add(curr.val);  // process node
    curr = curr.right;  // mimic recursive right descent
  }
  return res;
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Stack Frame",
        definition:
          "Per-invocation memory block on the thread stack storing parameters, local variables, and return address.",
      },
      {
        term: "Tail Call Optimization (TCO)",
        definition:
          "Compiler optimization reusing the current stack frame for a tail recursive call—NOT performed by the standard JVM.",
      },
    ],
    interviewScript:
      "\"By halving the exponent on every call, `fastPow` cuts time from O(n) to O(log n) and keeps stack depth at O(log n). I'll widen `n` to `long` before negating so `Integer.MIN_VALUE` doesn't overflow. And for tree/graph inputs that could be 10^5 nodes deep in Java, I'd switch to an explicit ArrayDeque since the JVM doesn't optimize tail recursion.\"",
    interviewPitfalls: [
      "Assuming Java performs Tail Call Optimization—deep tail recursion still throws StackOverflowError.",
      "Negating `Integer.MIN_VALUE` as an `int` (`-Integer.MIN_VALUE == Integer.MIN_VALUE`), causing infinite recursion.",
      "Forgetting to include recursion call-stack depth in space complexity analysis.",
    ],
    quickCheck: [
      {
        question:
          "What happens in Java if you run a recursive DFS of depth 200,000 on a skewed tree, even if it is written in tail-recursive form?",
        options: [
          "The JVM optimizes it to O(1) stack space automatically",
          "It throws `StackOverflowError` because the JVM does not perform Tail Call Optimization",
          "It automatically moves frames to the Heap",
          "It silently returns null",
        ],
        correctIndex: 1,
        explanation:
          "Standard HotSpot JVM does not implement TCO; deep linear recursion should be rewritten iteratively using an explicit `ArrayDeque`.",
      },
      {
        question:
          "Why does `myPow(double x, int n)` widen `n` to `long` before negating negative exponents?",
        options: [
          "Java forbids negating ints",
          "`-Integer.MIN_VALUE` overflows 32-bit int and stays negative, causing infinite recursion",
          "Doubles require long exponents",
          "To make division faster",
        ],
        correctIndex: 1,
        explanation:
          "In two's complement 32-bit math, `Math.abs(Integer.MIN_VALUE)` overflows back to `-2147483648`.",
      },
    ],
    linkedQuestionId: "alg-int-recursion",
    references: [
      {
        label: "MIT OCW: Divide and Conquer & Master Theorem",
        url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
      },
    ],
  },

  // ===================== LESSON 12: HEAP =====================
  {
    id: "lesson-alg-12-heap",
    track: "algorithms",
    level: "intermediate",
    order: 12,
    title: "Heaps (Priority Queue), Top-K & K-Way Merging",
    subtitle:
      "Binary heap array layout, O(n log k) Top-K, Two-Heaps streaming median, and O(N log K) lazy K-way merge",
    readMinutes: 10,
    summary:
      "A Binary Heap maintains the minimum (or maximum) element at the root in O(1) peek and O(log k) insert/poll—powering Top-K queries, streaming medians, Dijkstra's algorithm, and external K-way merging for datasets larger than RAM.",
    learningObjectives: [
      "Explain how a complete binary tree maps cleanly onto a flat array (`parent=(i-1)/2`, `left=2i+1`, `right=2i+2`) and why bottom-up heapify is O(n).",
      "Solve Top-K Frequent Elements with a size-K Min-Heap in O(n log k) (and compare against O(n) Bucket Sort).",
      "Compute a running median on an unbounded stream in O(log n) per insert using Two Heaps.",
      "Merge K sorted streams lazily in O(N log K) time and O(K) memory, plus explain external disk merge sort.",
    ],
    intuition: {
      title: "Why Sort All 10 Million Items When You Only Need the Top 10?",
      body: "Full sorting costs O(n log n) because it orders every single element. A Min-Heap of size K acts as a bouncer for an exclusive club of size K: any newcomer smaller than the club's weakest member (`heap.peek()`) is rejected in O(1); stronger ones evict the weakest in O(log k)—saving huge time and memory.",
    },
    visual: {
      id: "heap",
      title: "Min-Heap Complete Binary Tree & Flat Array Mapping",
      caption:
        "Every parent <= both children (root is always the global minimum). Stored contiguously in an array with zero node pointers: parent = (i-1)/2, children = 2i+1 and 2i+2.",
    },
    keyTakeaways: [
      "Top-K LARGEST uses a MIN-heap of size K (evicting the smallest of the K finalists); Top-K SMALLEST uses a MAX-heap of size K.",
      "Java's `PriorityQueue` is a Min-Heap by default; pass `Comparator.reverseOrder()` or `Integer.compare(b, a)` for a Max-Heap.",
      "Two-Heaps Median maintains `maxHeap` (lower half) and `minHeap` (upper half) with `0 <= maxHeap.size() - minHeap.size() <= 1`.",
      "Lazy K-Way Merge seeds a Min-Heap with ONE cursor per stream -> O(N log K) time and O(K) memory (vs naive O(N log N) and O(N) memory).",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition Signals",
        body: "Reach for a Heap whenever you repeatedly need the current minimum or maximum of a dynamically changing set.",
        table: {
          caption: "Heap Interview Patterns",
          headers: ["Prompt Cue", "Heap Setup", "Time / Space"],
          rows: [
            ["Top-K largest / most frequent / closest points", "Min-Heap capped at size K", "O(n log k) / O(k)"],
            ["Running median of a data stream", "Max-Heap (lower half) + Min-Heap (upper half)", "O(log n) add / O(1) median"],
            ["Merge K sorted lists / distributed log streams", "Min-Heap of size K holding stream cursors", "O(N log K) / O(K)"],
            ["Task scheduler / meeting rooms II / Dijkstra", "Min-Heap keyed by earliest end time or distance", "O(n log n) / O(n)"],
          ],
        },
      },
      {
        heading: "2. Top-K Frequent & Two-Heaps Running Median",
        body: "For Top-K Frequent, count frequencies in a HashMap, then maintain a Min-Heap of size K ordered by frequency. For Running Median, push into `lo` (Max-Heap), rebalance the top of `lo` into `hi` (Min-Heap), and ensure `lo.size() >= hi.size()`.",
        code: {
          language: "java",
          title: "TopKAndRunningMedian.java",
          snippet: `// 1. Top-K Frequent Elements: O(n log k) time, O(n) space
public int[] topKFrequent(int[] nums, int k) {
  Map<Integer, Integer> freq = new HashMap<>();
  for (int x : nums) freq.merge(x, 1, Integer::sum);

  PriorityQueue<Integer> minHeap = new PriorityQueue<>(
      (a, b) -> Integer.compare(freq.get(a), freq.get(b)));
  for (int num : freq.keySet()) {
    minHeap.offer(num);
    if (minHeap.size() > k) minHeap.poll(); // evict smallest frequency
  }

  int[] res = new int[k];
  for (int i = k - 1; i >= 0; i--) res[i] = minHeap.poll();
  return res;
}

// 2. Two-Heaps Streaming Median: O(log n) addNum, O(1) findMedian
class MedianFinder {
  private final PriorityQueue<Integer> lo = new PriorityQueue<>(Comparator.reverseOrder());
  private final PriorityQueue<Integer> hi = new PriorityQueue<>();

  public void addNum(int num) {
    lo.offer(num);
    hi.offer(lo.poll()); // keep max(lo) <= min(hi)
    if (hi.size() > lo.size()) {
      lo.offer(hi.poll()); // keep lo.size() == hi.size() or hi.size() + 1
    }
  }

  public double findMedian() {
    if (lo.size() > hi.size()) return lo.peek();
    return (lo.peek() + hi.peek()) / 2.0;
  }
}`,
        },
      },
      {
        heading: "3. Lazy K-Way Merge Iterator & External Memory Scaling",
        body: "Seed a Min-Heap with one `(currentEvent, iterator)` cursor per non-empty stream. Each `next()` polls the globally smallest cursor and advances ONLY that iterator.\n\nFor 500GB files exceeding RAM, split into sorted RAM-sized runs on disk, then run an external K-way merge using buffered disk readers so memory stays O(K * bufferSize).",
        callout: {
          type: "example",
          title: "Dry-Run: Merging 3 Sorted Streams [1, 7], [2, 6], [4, 5]",
          body: "Initial heap: {1(s0), 2(s1), 4(s2)}. Poll 1 -> push 7(s0) -> {2, 4, 7}. Poll 2 -> push 6(s1) -> {4, 6, 7}. Poll 4 -> push 5(s2) -> {5, 6, 7}. Poll 5, 6, 7. Heap size never exceeded K = 3!",
        },
        code: {
          language: "java",
          title: "KWayMergeIterator.java",
          snippet: `record LogEvent(long timestamp, String payload) {}

public Iterator<LogEvent> mergeStreams(List<Iterator<LogEvent>> streams) {
  record Cursor(LogEvent current, Iterator<LogEvent> it) {}

  PriorityQueue<Cursor> pq = new PriorityQueue<>(
      Comparator.comparingLong(c -> c.current().timestamp()));
  for (Iterator<LogEvent> it : streams) {
    if (it.hasNext()) pq.offer(new Cursor(it.next(), it));
  }

  return new Iterator<>() {
    @Override public boolean hasNext() { return !pq.isEmpty(); }

    @Override public LogEvent next() {
      if (pq.isEmpty()) throw new NoSuchElementException();
      Cursor min = pq.poll();
      if (min.it().hasNext()) {
        pq.offer(new Cursor(min.it().next(), min.it()));
      }
      return min.current();
    }
  };
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Heapify (Floyd's Build)",
        definition:
          "Bottom-up construction of a binary heap from an unsorted array in O(n) time (faster than n individual O(log n) inserts).",
      },
      {
        term: "External K-Way Merge",
        definition:
          "Sorting files larger than RAM by sorting RAM-sized chunks to disk and merging them lazily through a size-K min-heap.",
      },
    ],
    interviewScript:
      "\"Instead of loading all N events into memory and sorting in O(N log N), I'll seed a min-heap of size K with one active cursor per non-empty iterator. Each `next()` polls the smallest timestamp and pulls only the next item from that stream—giving O(N log K) time and O(K) memory, which scales directly to external disk sorting.\"",
    interviewPitfalls: [
      "Pushing all N elements from all K streams into the heap upfront—wastes O(N) memory and degrades to O(N log N).",
      "Using a Max-Heap of size K to find the Top-K LARGEST elements—evicts the wrong end! Top-K largest requires a MIN-Heap.",
      "Calling `PriorityQueue.remove(obj)` inside a loop—it performs an O(n) linear scan, not O(log n)!",
    ],
    quickCheck: [
      {
        question:
          "What is the time and heap-memory complexity of lazily merging N total events across K sorted streams using a min-heap?",
        options: [
          "O(N * K) time, O(N) space",
          "O(N log K) time, O(K) space",
          "O(N log N) time, O(N) space",
          "O(K log N) time, O(1) space",
        ],
        correctIndex: 1,
        explanation:
          "The heap holds at most one active cursor per stream (size K), and each of the N elements is offered and polled once in O(log K).",
      },
      {
        question:
          "Which heap type and size should you use to find the Top-K LARGEST elements in O(n log k) time?",
        options: [
          "Max-Heap of size K",
          "Min-Heap of size K",
          "Max-Heap of size N",
          "Two Min-Heaps of size N/2",
        ],
        correctIndex: 1,
        explanation:
          "A Min-Heap of size K keeps the Kth largest at the root so any smaller incoming element is discarded immediately and larger ones evict the smallest of the top K.",
      },
    ],
    linkedQuestionId: "alg-adv-kway-merge",
    references: [
      {
        label: "Java 21 PriorityQueue Documentation",
        url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html",
      },
    ],
  },
];
