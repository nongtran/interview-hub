import type { Lesson } from "../lessons";

export const ALGORITHMS_LESSONS_PART_1: Lesson[] = [
  // ===================== LESSON 1: ARRAYS =====================
  {
    id: "lesson-alg-01-arrays",
    track: "algorithms",
    level: "basic",
    order: 1,
    title: "Arrays & Dynamic Arrays",
    subtitle:
      "Contiguous memory locality, amortized O(1) resizing, Kadane's algorithm, and in-place prefix/suffix passes",
    readMinutes: 9,
    summary:
      "Arrays are the foundation of almost every data structure and coding interview. Mastering contiguous memory layout, amortized resizing, Kadane's running-state recurrence, and O(1) extra-space scans unlocks Stack, Hashing, Two Pointers, Prefix Sum, and Sorting.",
    learningObjectives: [
      "Explain why contiguous memory gives arrays O(1) random access and superior CPU cache locality over linked structures.",
      "Prove why ArrayList dynamic doubling achieves O(1) amortized append despite O(n) copy spikes.",
      "Implement Kadane's Algorithm for Maximum Subarray Sum with a step-by-step dry run.",
      "Compute Product of Array Except Self in O(n) time and O(1) auxiliary space without division.",
    ],
    intuition: {
      title: "Arrays Are Numbered Lockers Side by Side in Memory",
      body: "Because every element has the exact same width and sits contiguously in RAM (address = base + index * size), the CPU jumps directly to index i in one arithmetic step and pre-fetches neighboring elements into L1/L2 cache lines. The trade-off: inserting or deleting in the middle forces shifting all subsequent elements in O(n).",
    },
    visual: {
      id: "arrays",
      title: "Contiguous Memory & Kadane's Running Subarray",
      caption:
        "Elements sit back-to-back in memory (O(1) indexing). Kadane's algorithm tracks the best contiguous sum ending at each index, resetting whenever the prior running sum hurts the current element.",
    },
    keyTakeaways: [
      "Random access A[i] is O(1); middle insert/delete is O(n) due to shifting; dynamic array append is O(1) amortized (1.5x–2x growth).",
      "Kadane's invariant: cur = Math.max(nums[i], cur + nums[i]) decides in O(1) whether to extend the prior subarray or start fresh at i.",
      "When division is forbidden or zeros exist, replace totalProduct / nums[i] with a left-to-right prefix product pass followed by a right-to-left suffix scalar.",
      "Always check empty arrays, single-element arrays, all-negative arrays (Kadane must initialize best = nums[0], not 0), and integer overflow (use long when summing).",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition & Complexity Profile",
        body: "Before coding an array problem, identify whether you need a single running state (Kadane), two directional passes (prefix/suffix), or in-place index rearrangement.",
        table: {
          caption: "Array Operations & Interview Pattern Recognition",
          headers: ["Prompt Cue / Operation", "Pattern / Mechanism", "Time", "Extra Space"],
          rows: [
            ["Access or overwrite A[i]", "Direct base + i * width offset", "O(1)", "O(1)"],
            ["Append to ArrayList", "Geometric resize (1.5x in Java)", "O(1) amortized", "O(n) worst copy"],
            ["Max/min contiguous subarray sum", "Kadane's running-best state", "O(n)", "O(1)"],
            ["Result at i depends on all j != i", "Left prefix pass + right suffix pass", "O(n)", "O(1) excl. output"],
            ["Values in [1..n] missing/duplicated", "In-place index-as-hash / cyclic swap", "O(n)", "O(1)"],
          ],
        },
      },
      {
        heading: "2. Kadane's Algorithm (Maximum Subarray Sum)",
        body: "A brute-force check over all (i, j) pairs takes O(n^2). Kadane's insight is that any prefix with a negative sum can only drag down a future subarray—so at every index i, either extend the running subarray (cur + nums[i]) or restart fresh at nums[i].",
        callout: {
          type: "example",
          title: "Dry-Run Walkthrough: nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
          body: "i=0 (-2): cur=-2, best=-2 | i=1 (1): max(1, -1)=1, best=1 | i=2 (-3): cur=-2, best=1 | i=3 (4): max(4, 2)=4, best=4 | i=4 (-1): cur=3, best=4 | i=5 (2): cur=5, best=5 | i=6 (1): cur=6, best=6 (subarray [4,-1,2,1]) | i=7 (-5): cur=1, best=6 | i=8 (4): cur=5, best=6. Answer: 6.",
        },
        code: {
          language: "java",
          title: "KadaneMaxSubarray.java",
          snippet: `public int maxSubArray(int[] nums) {
  int cur = nums[0];
  int best = nums[0];

  for (int i = 1; i < nums.length; i++) {
    // Either start a new subarray at nums[i] or extend the previous one
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`,
        },
      },
      {
        heading: "3. In-Place Prefix & Suffix Pass (Product Except Self)",
        body: "Computing the product of all elements except nums[i] without division (and safely handling zeros) decomposes cleanly into product(0..i-1) * product(i+1..n-1).\n\nInstead of allocating two separate prefix[] and suffix[] arrays, store prefix products directly in the output array res[], then sweep right-to-left with a single scalar suffix variable.",
        steps: [
          "Pass 1 (Left -> Right): Set res[0] = 1, and for i = 1..n-1 set res[i] = res[i - 1] * nums[i - 1].",
          "Pass 2 (Right -> Left): Maintain int suffix = 1. Multiply res[i] *= suffix, then update suffix *= nums[i].",
          "Result: Every index holds leftProduct * rightProduct in O(n) time and O(1) extra space beyond the output array.",
        ],
        code: {
          language: "java",
          title: "ProductExceptSelf.java",
          snippet: `public int[] productExceptSelf(int[] nums) {
  int n = nums.length;
  int[] res = new int[n];

  // Pass 1: res[i] stores product of all elements strictly to the left of i
  res[0] = 1;
  for (int i = 1; i < n; i++) {
    res[i] = res[i - 1] * nums[i - 1];
  }

  // Pass 2: multiply by running product of all elements strictly to the right
  int suffix = 1;
  for (int i = n - 1; i >= 0; i--) {
    res[i] *= suffix;
    suffix *= nums[i];
  }
  return res;
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Amortized O(1)",
        definition:
          "Average cost per operation over a sequence of n operations—even if occasional resizes cost O(n), total copy work is < 2n.",
      },
      {
        term: "Cache Locality",
        definition:
          "CPUs fetch 64-byte cache lines; scanning contiguous array memory avoids pointer-chasing cache misses.",
      },
      {
        term: "In-Place Algorithm",
        definition:
          "Transforms input using O(1) auxiliary space (excluding output) by reusing indices or scalar accumulators.",
      },
      {
        term: "Subarray vs Subsequence",
        definition:
          "A subarray MUST be contiguous; a subsequence preserves relative order but may skip elements.",
      },
    ],
    interviewScript:
      "\"Since the problem asks for a contiguous subarray optimum, I'll maintain a running state ending at index i (Kadane's invariant) rather than checking all O(n^2) pairs. I'll initialize both cur and best to nums[0] so all-negative inputs are handled safely, giving O(n) time and O(1) extra space.\"",
    interviewPitfalls: [
      "Initializing Kadane's best = 0, which returns the wrong answer (0) when every element in the array is negative.",
      "Confusing contiguous subarrays with non-contiguous subsequences during problem clarification.",
      "Using totalProduct / nums[i] for Product Except Self—crashes on a single zero and violates no-division constraints.",
    ],
    quickCheck: [
      {
        question:
          "Why does initializing `best = 0` break Kadane's Algorithm on `nums = [-5, -2, -8]`?",
        options: [
          "It causes an ArrayIndexOutOfBoundsException",
          "It returns 0 instead of the true maximum non-empty subarray sum (-2)",
          "It turns time complexity into O(n^2)",
          "It overflows 32-bit integers",
        ],
        correctIndex: 1,
        explanation:
          "When all values are negative, the best non-empty subarray is the largest single element (-2). Initializing best = nums[0] handles all-negative inputs cleanly.",
      },
      {
        question:
          "What is the amortized time complexity of appending n elements to a dynamic array that doubles capacity when full?",
        options: [
          "O(n) per append",
          "O(log n) per append",
          "O(1) amortized per append (O(n) total work across n appends)",
          "O(n log n) total work",
        ],
        correctIndex: 2,
        explanation:
          "Total copy operations across n appends form the geometric series 1 + 2 + 4 + ... + n/2 < n, so n appends take O(n) total work—O(1) amortized each.",
      },
    ],
    linkedQuestionId: "alg-basic-arrays",
    references: [
      {
        label: "CP-Algorithms: Maximum Subarray (Kadane)",
        url: "https://cp-algorithms.com/others/maximum_average_segment.html",
      },
      {
        label: "OpenJDK ArrayList Source (Growth Policy)",
        url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html",
      },
    ],
  },

  // ===================== LESSON 2: STACK & QUEUE =====================
  {
    id: "lesson-alg-02-stack-queue",
    track: "algorithms",
    level: "basic",
    order: 2,
    title: "Stack, Queue & Monotonic Structures",
    subtitle:
      "LIFO vs FIFO invariants, ArrayDeque over legacy Stack, Monotonic Stacks, and O(n) Sliding Window Maximum",
    readMinutes: 9,
    summary:
      "Stacks and Queues restrict insertion and removal to O(1) endpoints, turning nested matching, nearest-greater queries, and sliding window extrema from O(n^2) scans into clean O(n) single-pass algorithms.",
    learningObjectives: [
      "Choose Java's ArrayDeque over legacy synchronized java.util.Stack and LinkedList.",
      "Apply a Monotonic Decreasing Stack to solve Next Greater Element and Daily Temperatures in O(n).",
      "Use a Monotonic Deque storing indices to compute Sliding Window Maximum in O(n).",
      "Prove why nested while-loops inside monotonic stack/deque passes still run in O(n) total time.",
    ],
    intuition: {
      title: "Monotonic Stack: Keep Only Elements That Still Have a Future",
      body: "Imagine standing in a line looking right for the first taller person. If a 190cm person arrives after a 165cm person, the 165cm person can NEVER be the next taller answer for anyone standing further left—so you immediately pop and discard them. Because each element is pushed once and popped at most once, total work is strictly O(n).",
    },
    visual: {
      id: "stack-queue",
      title: "LIFO Stack, FIFO Queue & Monotonic Decreasing Stack",
      caption:
        "Stacks resolve the most recent unresolved state (LIFO); Queues process oldest arrivals first (FIFO). A Monotonic Stack pops dominated elements immediately so each index is touched at most twice.",
    },
    keyTakeaways: [
      "In Java, always use Deque<Integer> stack = new ArrayDeque<>() (faster, unsynchronized, contiguous circular array) instead of legacy Stack<>.",
      "Store INDICES (not just values) inside monotonic stacks and deques so you can compute distances (i - prevIdx) and evict out-of-window elements (dq.peekFirst() <= i - k).",
      "Monotonic Decreasing Stack finds Next Greater Element; Monotonic Increasing Stack finds Next Smaller Element (e.g., Largest Rectangle in Histogram).",
      "Every element enters the stack/deque once and leaves at most once -> strict O(n) time, O(n) worst-case space.",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition Signals",
        body: "Reach for a Stack, Queue, or Monotonic Deque whenever the problem involves nested structure, order preservation, or 'nearest greater/smaller' queries.",
        table: {
          caption: "Stack & Queue Interview Signals",
          headers: ["Prompt Cue", "Data Structure", "Time / Space"],
          rows: [
            ["Balanced brackets, HTML/XML tags, undo history, expression eval", "LIFO Stack (ArrayDeque)", "O(n) / O(n)"],
            ["Next Greater / Next Smaller / span / histogram area", "Monotonic Stack (store indices)", "O(n) / O(n)"],
            ["Max or Min inside every sliding window of size k", "Monotonic Deque (ArrayDeque)", "O(n) / O(k)"],
            ["Level-by-level traversal, rate limiter timestamps, task scheduling", "FIFO Queue (ArrayDeque)", "O(n) / O(n)"],
          ],
        },
      },
      {
        heading: "2. Matching Nested Structure (Valid Parentheses)",
        body: "Push the expected closing bracket whenever you see an opener. On any closer, verify the stack is non-empty and matches the top in O(1). At the end, the stack MUST be empty (catching unclosed openers like '((').",
        code: {
          language: "java",
          title: "ValidParentheses.java",
          snippet: `public boolean isValid(String s) {
  Deque<Character> stack = new ArrayDeque<>();
  for (char c : s.toCharArray()) {
    if (c == '(') stack.push(')');
    else if (c == '[') stack.push(']');
    else if (c == '{') stack.push('}');
    else if (stack.isEmpty() || stack.pop() != c) {
      return false;
    }
  }
  return stack.isEmpty();
}`,
        },
      },
      {
        heading: "3. Monotonic Decreasing Stack (Daily Temperatures)",
        body: "Given daily temperatures, return how many days until a warmer temperature for each day. Maintain a stack of unresolved day indices whose temperatures are monotonically decreasing.\n\nWhen day i is warmer than stack.peek(), day i is the FIRST warmer day for stack.peek()—pop it and record i - prevIdx.",
        callout: {
          type: "example",
          title: "Dry-Run Trace: temps = [73, 74, 75, 71, 69, 72]",
          body: "i=0 (73): push 0 -> [0] | i=1 (74>73): pop 0, ans[0]=1; push 1 -> [1] | i=2 (75>74): pop 1, ans[1]=1; push 2 -> [2] | i=3 (71): push 3 -> [2,3] | i=4 (69): push 4 -> [2,3,4] | i=5 (72): pop 4 (ans[4]=1), pop 3 (ans[3]=2), stop at 75; push 5 -> [2,5].",
        },
        code: {
          language: "java",
          title: "MonotonicDailyTemps.java",
          snippet: `public int[] dailyTemperatures(int[] temps) {
  int n = temps.length;
  int[] ans = new int[n];
  Deque<Integer> stack = new ArrayDeque<>(); // stores indices with decreasing temps

  for (int i = 0; i < n; i++) {
    while (!stack.isEmpty() && temps[i] > temps[stack.peek()]) {
      int prevDay = stack.pop();
      ans[prevDay] = i - prevDay;
    }
    stack.push(i);
  }
  return ans;
}`,
        },
      },
      {
        heading: "4. Monotonic Deque (Sliding Window Maximum)",
        body: "A heap gives O(n log k) for sliding window maximum, but a Monotonic Decreasing Deque achieves O(n). Evict expired indices from the front (peekFirst <= i - k) and pop smaller values from the back before adding i—the front always holds the current window's maximum.",
        code: {
          language: "java",
          title: "SlidingWindowMaxDeque.java",
          snippet: `public int[] maxSlidingWindow(int[] nums, int k) {
  int n = nums.length;
  int[] res = new int[n - k + 1];
  Deque<Integer> dq = new ArrayDeque<>(); // indices in decreasing value order

  for (int i = 0; i < n; i++) {
    // 1. Drop indices that fell out of the left edge of [i - k + 1 .. i]
    if (!dq.isEmpty() && dq.peekFirst() <= i - k) {
      dq.pollFirst();
    }
    // 2. Drop smaller values from back: they can never beat nums[i]
    while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) {
      dq.pollLast();
    }
    dq.offerLast(i);

    if (i >= k - 1) {
      res[i - k + 1] = nums[dq.peekFirst()];
    }
  }
  return res;
}`,
        },
      },
    ],
    glossary: [
      {
        term: "LIFO / FIFO",
        definition:
          "Last-In First-Out (Stack) vs First-In First-Out (Queue).",
      },
      {
        term: "Monotonic Stack",
        definition:
          "A stack whose elements stay strictly increasing or decreasing by popping any element that violates the order upon push.",
      },
      {
        term: "Deque",
        definition:
          "Double-Ended Queue supporting O(1) push/pop/peek at both head and tail.",
      },
    ],
    interviewScript:
      "\"Because we need the first warmer day to the right, a brute-force scan is O(n^2). Instead, I'll keep a monotonic decreasing stack of unresolved indices using ArrayDeque. Whenever a warmer temperature arrives, it resolves all cooler indices on top of the stack; since each index is pushed and popped at most once, runtime is strictly O(n).\"",
    interviewPitfalls: [
      "Using java.util.Stack in Java interviews—it extends Vector and acquires a synchronized lock on every push/pop.",
      "Forgetting to check stack.isEmpty() before calling stack.pop() or stack.peek(), throwing NoSuchElementException.",
      "Storing raw values instead of indices in a monotonic deque, making it impossible to know when the front element has slid out of the window.",
    ],
    quickCheck: [
      {
        question:
          "Why does a Monotonic Stack algorithm with a `while` loop inside a `for` loop still run in O(n) time?",
        options: [
          "Because ArrayDeque automatically parallelizes pops",
          "Because each element is pushed onto the stack once and popped at most once across the entire run (<= 2n ops)",
          "Because the inner while loop runs at most log n times",
          "Because Java caches popped elements",
        ],
        correctIndex: 1,
        explanation:
          "Amortized analysis: an element cannot be popped unless it was previously pushed, capping total pops across all iterations at n.",
      },
      {
        question:
          "In Sliding Window Maximum with a Monotonic Deque, why do we remove elements from the BACK when `nums[dq.peekLast()] <= nums[i]`?",
        options: [
          "To keep the deque sorted ascending",
          "Because nums[i] is both larger (or equal) AND newer, so those older smaller elements can never be the maximum of any current or future window",
          "To prevent integer overflow",
          "Because Deque only allows polling from the back",
        ],
        correctIndex: 1,
        explanation:
          "Dominated elements are strictly worse in both value and remaining window lifetime, so keeping them is useless.",
      },
    ],
    linkedQuestionId: "alg-basic-stack-queue",
    references: [
      {
        label: "Java 21 ArrayDeque Documentation",
        url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html",
      },
      {
        label: "CP-Algorithms: Minimum Stack / Minimum Queue",
        url: "https://cp-algorithms.com/data_structures/stack_queue_modification.html",
      },
    ],
  },

  // ===================== LESSON 3: HASHING =====================
  {
    id: "lesson-alg-03-hashing",
    track: "algorithms",
    level: "basic",
    order: 3,
    title: "Hashing, HashMap & Frequency Patterns",
    subtitle:
      "O(1) complement lookups, canonical grouping signatures, HashSet sequence starts, and collision mechanics",
    readMinutes: 9,
    summary:
      "Hashing trades O(n) extra memory to eliminate repeated O(n) inner searches, dropping O(n^2) pair, grouping, and deduplication algorithms down to O(n) expected time.",
    learningObjectives: [
      "Explain how hash functions, load factor (0.75), and Java 8+ Red-Black Tree bucket treeification maintain O(1) expected lookups.",
      "Apply the one-pass complement lookup pattern (Two Sum) without reusing the same element.",
      "Design canonical grouping keys (26-char frequency signature) to avoid O(k log k) sorting in Group Anagrams.",
      "Solve Longest Consecutive Sequence in O(n) using HashSet sequence-start detection.",
    ],
    intuition: {
      title: "Hashing Turns 'Search the Whole Room' Into 'Check One Coat Hook'",
      body: "Instead of scanning every previously seen item to ask 'have I seen target - x?', a hash function maps the key directly to a deterministic bucket index in O(1). Whenever you see nested loops searching for a partner, duplicate, or frequency count, ask: what key should I store in a HashMap or HashSet?",
    },
    visual: {
      id: "hashing",
      title: "Hash Function, Bucket Array & Collision Chaining",
      caption:
        "Keys hash to bucket indices via hash(k) % capacity. Colliding keys share a bucket chain (or Red-Black tree in Java 8+ when chain >= 8), preserving O(1) expected get/put.",
    },
    keyTakeaways: [
      "HashMap lookup/insert is O(1) expected, O(n) worst-case under adversarial collisions (O(log n) in Java 8+ for Comparable keys via treeified bins).",
      "For lowercase ASCII strings, a 26-int frequency count or canonical signature beats sorting O(k log k) -> O(k).",
      "In Longest Consecutive Sequence, only start counting from x if !set.contains(x - 1)—guaranteeing each number is visited at most twice (O(n) total).",
      "Never mutate a key's fields after inserting it into a HashMap/HashSet, and remember arrays (int[]) use reference identity—use Arrays.toString() or a String/Record key instead.",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition Signals",
        body: "Hashing is the fastest lever for cutting an O(n^2) brute-force solution down to O(n).",
        table: {
          caption: "Hashing Interview Patterns",
          headers: ["Prompt Cue", "Hash Key / Value Design", "Time / Space"],
          rows: [
            ["Find pair summing to target (unsorted)", "Map<value, index> -> lookup target - x", "O(n) / O(n)"],
            ["Group items by equivalence (anagrams)", "Map<canonicalSignature, List<String>>", "O(n * k) / O(n * k)"],
            ["Check existence / duplicates / consecutive runs", "HashSet<Integer> + start-of-run check", "O(n) / O(n)"],
            ["Track counts of characters/items", "int[26] / int[128] or Map<T, Integer>", "O(n) / O(alphabet)"],
          ],
        },
      },
      {
        heading: "2. One-Pass Complement Lookup (Two Sum)",
        body: "Check whether target - nums[i] already exists in the map BEFORE inserting nums[i]. This prevents matching an element with itself (e.g., target = 6, nums[i] = 3) and finishes in a single pass.",
        code: {
          language: "java",
          title: "TwoSumComplement.java",
          snippet: `public int[] twoSum(int[] nums, int target) {
  Map<Integer, Integer> seen = new HashMap<>();
  for (int i = 0; i < nums.length; i++) {
    int need = target - nums[i];
    if (seen.containsKey(need)) {
      return new int[] { seen.get(need), i };
    }
    seen.put(nums[i], i);
  }
  return new int[0];
}`,
        },
      },
      {
        heading: "3. Canonical Signature Grouping (Group Anagrams)",
        body: "Sorting each word of length k takes O(k log k) per word. For lowercase English letters, count all 26 frequencies and build a delimited key (e.g., '1#0#2#...') in O(k) time.",
        code: {
          language: "java",
          title: "GroupAnagrams.java",
          snippet: `public List<List<String>> groupAnagrams(String[] strs) {
  Map<String, List<String>> groups = new HashMap<>();
  int[] counts = new int[26];

  for (String s : strs) {
    Arrays.fill(counts, 0);
    for (int i = 0; i < s.length(); i++) {
      counts[s.charAt(i) - 'a']++;
    }
    StringBuilder key = new StringBuilder(52);
    for (int c : counts) {
      key.append(c).append('#');
    }
    groups.computeIfAbsent(key.toString(), k -> new ArrayList<>()).add(s);
  }
  return new ArrayList<>(groups.values());
}`,
        },
      },
      {
        heading: "4. O(n) Sequence-Start Check (Longest Consecutive Sequence)",
        body: "Sorting takes O(n log n). To achieve O(n), put all numbers into a HashSet and ONLY expand upward (x, x+1, x+2...) when x - 1 is NOT in the set.\n\nThis guarantees you never re-walk the middle of a sequence—each element participates in at most one while-loop step.",
        callout: {
          type: "example",
          title: "Dry-Run: nums = [100, 4, 200, 1, 3, 2]",
          body: "Set = {100, 4, 200, 1, 3, 2}. Skip 4 (3 exists), skip 3 (2 exists), skip 2 (1 exists). Start at 100 -> len 1. Start at 200 -> len 1. Start at 1 (0 absent) -> 1, 2, 3, 4 -> len 4. Best = 4.",
        },
        code: {
          language: "java",
          title: "LongestConsecutiveSeq.java",
          snippet: `public int longestConsecutive(int[] nums) {
  Set<Integer> set = new HashSet<>();
  for (int x : nums) set.add(x);

  int best = 0;
  for (int x : set) {
    // Only start counting at the true beginning of a consecutive streak
    if (!set.contains(x - 1)) {
      int cur = x;
      int len = 1;
      while (set.contains(cur + 1)) {
        cur++;
        len++;
      }
      best = Math.max(best, len);
    }
  }
  return best;
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Load Factor",
        definition:
          "Ratio of stored entries to bucket capacity (default 0.75 in Java HashMap); exceeding it doubles the bucket array and rehashes.",
      },
      {
        term: "Canonical Key",
        definition:
          "A normalized representation guaranteed to be identical for all items belonging to the same equivalence class.",
      },
      {
        term: "Hash Collision",
        definition:
          "Two distinct keys mapping to the same bucket index, resolved via chaining/treeification or open addressing.",
      },
    ],
    interviewScript:
      "\"Sorting would cost O(n log n), so I'll trade O(n) space for a HashSet to get O(1) membership checks. By iterating over the deduplicated set and expanding only when x - 1 is absent, every number is visited at most twice—giving O(n) expected time.\"",
    interviewPitfalls: [
      "Iterating over the raw input array (with duplicates) instead of the deduplicated HashSet in Longest Consecutive Sequence—can degrade to O(n^2) on repeated start elements.",
      "Using int[] directly as a HashMap key in Java—arrays inherit Object.equals/hashCode (reference identity), not content equality.",
      "Omitting a delimiter '#' between counts in Group Anagrams ('1' + '10' collides with '11' + '0').",
    ],
    quickCheck: [
      {
        question:
          "Why does Group Anagrams need a delimiter (like '#') when building a string key from `int[26]` counts?",
        options: [
          "Java StringBuilder requires delimiters",
          "Without a delimiter, counts [1, 10] and [11, 0] would both serialize to '110' and falsely collide",
          "It makes HashMap sorting alphabetical",
          "It reduces memory by 50%",
        ],
        correctIndex: 1,
        explanation:
          "Multi-digit frequencies (e.g., 10 or 11 occurrences of a character) become ambiguous when concatenated without a separator.",
      },
      {
        question:
          "In Longest Consecutive Sequence, why should the outer loop iterate over `set` rather than the original `nums` array?",
        options: [
          "HashSet is always sorted",
          "Iterating over `nums` could re-run the entire streak repeatedly if the sequence-start value appears thousands of times in `nums`",
          "Arrays cannot be used in enhanced for-loops",
          "HashSet lookup is O(log n) otherwise",
        ],
        correctIndex: 1,
        explanation:
          "Duplicate start elements in nums would trigger redundant O(L) streak walks, degrading runtime from O(n) to O(n^2).",
      },
    ],
    linkedQuestionId: "alg-basic-hashing",
    references: [
      {
        label: "Java 21 HashMap Implementation Notes",
        url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html",
      },
    ],
  },

  // ===================== LESSON 4: TWO POINTERS =====================
  {
    id: "lesson-alg-04-two-pointers",
    track: "algorithms",
    level: "basic",
    order: 4,
    title: "Two Pointers (Opposite, Fast-Slow & Partitioning)",
    subtitle:
      "Converging pointers on sorted data, duplicate-free 3Sum, in-place compaction, and 3-way Dutch National Flag",
    readMinutes: 9,
    summary:
      "Two Pointers replaces nested O(n^2) loops with coordinated linear scans in O(1) extra space. It directly unlocks Linked List pointer manipulation and Sliding Window invariants.",
    learningObjectives: [
      "Distinguish opposite-direction converging pointers from same-direction read/write pointers.",
      "Implement 3Sum in O(n^2) time with clean, bug-free duplicate skipping at both outer and inner pointers.",
      "Compact or filter arrays in-place using a slow write pointer and fast read pointer.",
      "Partition an array into three regions in one pass using Dijkstra's Dutch National Flag invariant.",
    ],
    intuition: {
      title: "Exploit Monotonicity to Eliminate an Entire Row of Possibilities at Once",
      body: "On a sorted array, if A[L] + A[R] is too small, pairing A[L] with ANY index smaller than R will be even smaller—so incrementing L eliminates every remaining pair involving L in one O(1) step. That directional elimination collapses O(n^2) pair search to O(n).",
    },
    visual: {
      id: "two-pointers",
      title: "Converging Opposite Pointers on a Sorted Array",
      caption:
        "Left (L) and Right (R) move strictly inward based on whether A[L] + A[R] is below or above target, visiting each element at most once in O(n) time and O(1) extra space.",
    },
    keyTakeaways: [
      "Opposite pointers (L = 0, R = n - 1) require sorted order or a symmetric property (palindromes, trapping water, container area).",
      "Same-direction read/write pointers preserve relative order during in-place filtering/deduplication: write advances only when read finds a keeper.",
      "3-way partitioning (Dutch National Flag) maintains 3 invariants: [0..lo-1] < pivot, [lo..mid-1] == pivot, [hi+1..n-1] > pivot.",
      "In 3Sum, skip duplicates AFTER recording a match (and skip identical outer anchors) without needing a HashSet of triplets.",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition Signals",
        body: "Reach for Two Pointers whenever you want O(1) auxiliary space on a sorted array, palindrome, or in-place partitioning problem.",
        table: {
          caption: "Two-Pointer Sub-Patterns",
          headers: ["Prompt Cue", "Pointer Variant", "Time / Space"],
          rows: [
            ["Sorted pair/triplet sum, palindrome, max water container", "Opposite-direction (L -> <- R)", "O(n) or O(n^2) / O(1)"],
            ["Remove duplicates / move zeroes in-place", "Same-direction (slow write, fast read)", "O(n) / O(1)"],
            ["Sort 0s/1s/2s or partition < pivot / == pivot / > pivot", "3-way Dutch National Flag (lo, mid, hi)", "O(n) / O(1)"],
          ],
        },
      },
      {
        heading: "2. Opposite Pointers with Duplicate Skipping (3Sum)",
        body: "Sort the array in O(n log n), fix an anchor nums[i], and run opposite-direction Two Pointers (L = i + 1, R = n - 1) to find pairs summing to -nums[i].\n\nEarly termination: once nums[i] > 0, no three non-negative numbers can sum to 0.",
        callout: {
          type: "example",
          title: "Dry-Run: nums = [-1, 0, 1, 2, -1, -4] -> sorted [-4, -1, -1, 0, 1, 2]",
          body: "i=0 (-4): max pair 1+2=3 < 4 -> none. i=1 (-1): L=2 (-1), R=5 (2) -> sum 0 -> record [-1,-1,2], L=3, R=4 -> 0+1=1 -> sum 0 -> record [-1,0,1]. i=2 (-1): duplicate of nums[1], skip! i=3 (0): >0 check stops early.",
        },
        code: {
          language: "java",
          title: "ThreeSumPointers.java",
          snippet: `public List<List<Integer>> threeSum(int[] nums) {
  Arrays.sort(nums);
  List<List<Integer>> res = new ArrayList<>();

  for (int i = 0; i < nums.length - 2; i++) {
    if (nums[i] > 0) break; // sorted: remaining values are all positive
    if (i > 0 && nums[i] == nums[i - 1]) continue; // skip duplicate anchor

    int lo = i + 1, hi = nums.length - 1;
    while (lo < hi) {
      int sum = nums[i] + nums[lo] + nums[hi];
      if (sum == 0) {
        res.add(List.of(nums[i], nums[lo], nums[hi]));
        lo++;
        hi--;
        while (lo < hi && nums[lo] == nums[lo - 1]) lo++;
        while (lo < hi && nums[hi] == nums[hi + 1]) hi--;
      } else if (sum < 0) {
        lo++;
      } else {
        hi--;
      }
    }
  }
  return res;
}`,
        },
      },
      {
        heading: "3. Same-Direction Read/Write & 3-Way Partition",
        body: "For in-place deduplication on a sorted array, `write` marks the end of the clean prefix while `read` scans ahead. For 3-way partitioning (Sort Colors: 0, 1, 2), remember NOT to increment `mid` after swapping with `hi` because the element swapped in from `hi` has not been inspected yet!",
        code: {
          language: "java",
          title: "DutchNationalFlag.java",
          snippet: `// 1. In-place deduplication (returns new unique length)
public int removeDuplicates(int[] nums) {
  if (nums.length == 0) return 0;
  int write = 1;
  for (int read = 1; read < nums.length; read++) {
    if (nums[read] != nums[write - 1]) {
      nums[write++] = nums[read];
    }
  }
  return write;
}

// 2. Dijkstra's 3-way partition for values {0, 1, 2}
public void sortColors(int[] nums) {
  int lo = 0, mid = 0, hi = nums.length - 1;
  while (mid <= hi) {
    if (nums[mid] == 0) {
      swap(nums, lo++, mid++);
    } else if (nums[mid] == 1) {
      mid++;
    } else {
      // Do NOT increment mid: swapped element from hi is still uninspected
      swap(nums, mid, hi--);
    }
  }
}

private void swap(int[] a, int i, int j) {
  int tmp = a[i]; a[i] = a[j]; a[j] = tmp;
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Loop Invariant",
        definition:
          "A condition guaranteed to hold before and after every iteration (e.g., all elements outside [lo..hi] are already ruled out).",
      },
      {
        term: "Dutch National Flag",
        definition:
          "One-pass 3-way partitioning algorithm splitting elements into < pivot, == pivot, and > pivot in O(n) time and O(1) space.",
      },
    ],
    interviewScript:
      "\"After sorting in O(n log n), fixing each anchor lets me run converging left/right pointers in O(n) per anchor—O(n^2) total and O(1) extra space. I'll skip duplicate anchors and advance past duplicate lo/hi values right after recording a valid triplet.\"",
    interviewPitfalls: [
      "Incrementing `mid` after swapping `nums[mid]` with `nums[hi]` in Dutch National Flag—skips inspecting the incoming element from `hi`.",
      "Using `while (lo <= hi)` instead of `while (lo < hi)` in pair sums, allowing the same index to be paired with itself.",
      "Forgetting `lo < hi` guard inside inner duplicate-skipping while loops, causing ArrayIndexOutOfBoundsException.",
    ],
    quickCheck: [
      {
        question:
          "In Dutch National Flag (`sortColors`), why do we NOT increment `mid` when `nums[mid] == 2` and we swap with `nums[hi]`?",
        options: [
          "Because `hi` always points to 1",
          "Because the element swapped in from `hi` has not been inspected yet and might be 0 or 2",
          "Because `mid` only moves backwards",
          "To prevent swapping with `lo`",
        ],
        correctIndex: 1,
        explanation:
          "Everything to the left of `mid` is already partitioned, so swapping with `lo` brings in a known 1; swapping with `hi` brings in an unknown element that must be checked on the next iteration.",
      },
      {
        question:
          "Why can 3Sum break out of the outer loop as soon as `nums[i] > 0` on a sorted array?",
        options: [
          "Because negative numbers come after positive numbers",
          "Because nums[lo] and nums[hi] are >= nums[i] > 0, so their sum can never equal 0",
          "Because Java Arrays.sort stops at 0",
          "Because 0 cannot appear in a triplet",
        ],
        correctIndex: 1,
        explanation:
          "Three strictly positive numbers can never sum to zero.",
      },
    ],
    linkedQuestionId: "alg-basic-two-pointers",
    references: [
      {
        label: "Wikipedia: Dutch National Flag Problem",
        url: "https://en.wikipedia.org/wiki/Dutch_national_flag_problem",
      },
    ],
  },

  // ===================== LESSON 5: PREFIX SUM =====================
  {
    id: "lesson-alg-05-prefix-sum",
    track: "algorithms",
    level: "basic",
    order: 5,
    title: "Prefix Sum & Difference Arrays",
    subtitle:
      "O(1) range-sum queries, Prefix Sum + HashMap for Subarray Sum Equals K, 2D grids, and O(1) range updates",
    readMinutes: 8,
    summary:
      "Prefix Sums precompute cumulative totals so any subarray sum is answered by one subtraction in O(1). Paired with a HashMap, it solves negative-number subarray target problems where Sliding Window fails.",
    learningObjectives: [
      "Build a 1-indexed prefix sum array P[n+1] where sum(l..r) = P[r+1] - P[l] without boundary edge cases.",
      "Combine Prefix Sum + HashMap to count subarrays summing to K even when negative numbers are present.",
      "Apply 2D Prefix Sums via inclusion-exclusion for O(1) submatrix queries.",
      "Use a Difference Array to apply m range additions in O(m + n) instead of O(m * n).",
    ],
    intuition: {
      title: "Distance Between Two Mile Markers on a Highway",
      body: "If mile marker L is at 12 km from the start and mile marker R is at 47 km, you don't re-measure every meter between them—you just subtract 47 - 12 = 35 km. Prefix sums store the cumulative distance from index 0 so any range [l..r] is a single O(1) subtraction.",
    },
    visual: {
      id: "prefix-sum",
      title: "1-Indexed Prefix Sum Array & O(1) Range Subtraction",
      caption:
        "P[0] = 0 eliminates l == 0 checks. Any contiguous subarray sum A[l..r] equals P[r + 1] - P[l], and finding sum == K reduces to counting earlier prefixes equal to curSum - K.",
    },
    keyTakeaways: [
      "Always allocate prefix array of length n + 1 with P[0] = 0 so sum(l..r) = P[r + 1] - P[l] works uniformly for l = 0.",
      "When an array contains NEGATIVE numbers, Sliding Window breaks (expanding/shrinking is no longer monotonic)—use Prefix Sum + HashMap instead.",
      "Seed Map<Integer, Integer> prefixCount with (0 -> 1) before the loop so subarrays starting at index 0 are counted.",
      "Difference Array is the exact inverse of Prefix Sum: add +val at diff[l] and -val at diff[r + 1], then take one prefix sum at the end.",
    ],
    sections: [
      {
        heading: "1. Pattern Recognition Signals",
        body: "Choose Prefix Sum whenever you see repeated range queries, subarray sums with negative numbers, or batch range-increment updates.",
        table: {
          caption: "Prefix Sum vs Sliding Window vs Difference Array",
          headers: ["Prompt Cue", "Pattern", "Build / Query"],
          rows: [
            ["Many immutable range-sum queries on 1D/2D array", "1D / 2D Prefix Sum", "O(n) build / O(1) query"],
            ["Count/longest subarray with sum == K (WITH negatives)", "Prefix Sum + HashMap", "O(n) time / O(n) space"],
            ["Count/longest subarray with sum <= K (ALL positives)", "Sliding Window (better space)", "O(n) time / O(1) space"],
            ["Apply Q range updates [l, r] += delta, read final array", "Difference Array + 1 prefix pass", "O(1) update / O(n) build"],
          ],
        },
      },
      {
        heading: "2. Prefix Sum + HashMap (Subarray Sum Equals K)",
        body: "Because sum(l..r) = prefix[r+1] - prefix[l] = k, rearranging gives prefix[l] = curSum - k. As you scan left-to-right, count how many times (curSum - k) has already occurred in a HashMap.",
        callout: {
          type: "example",
          title: "Dry-Run: nums = [1, 2, 3, -2, 2], k = 3",
          body: "Start map={0:1}, cur=0, ans=0 | +1 -> cur=1, need -2 (0), map={0:1,1:1} | +2 -> cur=3, need 0 (1 hit -> ans=1), map={0:1,1:1,3:1} | +3 -> cur=6, need 3 (1 hit -> ans=2) | -2 -> cur=4, need 1 (1 hit -> ans=3) | +2 -> cur=6, need 3 (1 hit -> ans=4). Total = 4.",
        },
        code: {
          language: "java",
          title: "SubarraySumEqualsK.java",
          snippet: `public int subarraySum(int[] nums, int k) {
  Map<Integer, Integer> prefixFreq = new HashMap<>();
  prefixFreq.put(0, 1); // empty prefix sum = 0 occurs once

  int curSum = 0;
  int count = 0;
  for (int x : nums) {
    curSum += x;
    count += prefixFreq.getOrDefault(curSum - k, 0);
    prefixFreq.merge(curSum, 1, Integer::sum);
  }
  return count;
}`,
        },
      },
      {
        heading: "3. 2D Prefix Sum & Difference Array",
        body: "In 2D matrices, build P[r+1][c+1] = grid[r][c] + P[r][c+1] + P[r+1][c] - P[r][c]. For batch range updates (e.g., Corporate Flight Bookings), mark only the two endpoints in diff[] and reconstruct the final array in one linear sweep.",
        code: {
          language: "java",
          title: "DifferenceArrayRangeAdd.java",
          snippet: `// Apply each update [first, last, seats] (1-indexed) in O(1) each
public int[] corpFlightBookings(int[][] bookings, int n) {
  int[] diff = new int[n + 1];
  for (int[] b : bookings) {
    int l = b[0] - 1;
    int r = b[1] - 1;
    int delta = b[2];
    diff[l] += delta;
    if (r + 1 < n) diff[r + 1] -= delta;
  }

  int[] res = new int[n];
  int running = 0;
  for (int i = 0; i < n; i++) {
    running += diff[i];
    res[i] = running;
  }
  return res;
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Prefix Sum",
        definition:
          "Array P where P[i] equals the sum of the first i elements A[0..i-1].",
      },
      {
        term: "Difference Array",
        definition:
          "Array D where D[i] = A[i] - A[i-1], allowing O(1) range increments by updating only D[l] and D[r+1].",
      },
    ],
    interviewScript:
      "\"Since the input can contain negative numbers, sliding window monotonicity doesn't hold. Instead, I'll track the running prefix sum and store prefix frequencies in a HashMap seeded with {0: 1}. At each index, adding map.get(curSum - k) counts every valid subarray ending here in O(1), yielding O(n) time and O(n) space.\"",
    interviewPitfalls: [
      "Forgetting `prefixFreq.put(0, 1)`—misses every valid subarray that starts at index 0.",
      "Attempting Sliding Window on Subarray Sum Equals K when negative numbers are allowed.",
      "Inserting `curSum` into the map BEFORE querying `curSum - k`, which falsely counts empty subarrays when k == 0.",
    ],
    quickCheck: [
      {
        question:
          "Why does Sliding Window fail for `Subarray Sum Equals K` when `nums` can contain negative numbers?",
        options: [
          "HashMap does not accept negative keys",
          "Adding or removing elements no longer changes the window sum monotonically, so you cannot know when to shrink the left pointer",
          "Prefix sums cannot be negative",
          "Negative numbers cause O(n log n) sorting",
        ],
        correctIndex: 1,
        explanation:
          "Sliding window relies on knowing that expanding increases the sum and shrinking decreases it; negative numbers break that invariant.",
      },
      {
        question:
          "In `SubarraySumEqualsK`, why must `prefixFreq.getOrDefault(curSum - k, 0)` run BEFORE `prefixFreq.merge(curSum, 1, Integer::sum)`?",
        options: [
          "To avoid NullPointerException",
          "Because when k == 0, inserting curSum first would match the current prefix with itself (an empty subarray)",
          "To keep keys sorted",
          "It doesn't matter",
        ],
        correctIndex: 1,
        explanation:
          "A valid subarray must be non-empty (l <= r), so you must only match against strictly earlier prefix sums.",
      },
    ],
    linkedQuestionId: "alg-basic-prefix-sum",
    references: [
      {
        label: "USACO Guide: Prefix Sums & Difference Arrays",
        url: "https://usaco.guide/silver/prefix-sums",
      },
    ],
  },

  // ===================== LESSON 6: SORTING =====================
  {
    id: "lesson-alg-06-sorting",
    track: "algorithms",
    level: "basic",
    order: 6,
    title: "Sorting Algorithms, Custom Comparators & Intervals",
    subtitle:
      "Merge Sort stability, Quickselect O(n) partitioning, TimSort, and interval sweep-line patterns",
    readMinutes: 10,
    summary:
      "Sorting establishes global order in O(n log n), unlocking Binary Search, greedy interval scheduling, and duplicate grouping. Interviews test both internal trade-offs (stability, worst-case pivots, memory) and custom comparator mastery.",
    learningObjectives: [
      "Compare Merge Sort, Quick Sort, Heap Sort, TimSort, and Counting/Bucket Sort by stability, worst-case time, and auxiliary space.",
      "Implement Merge Sort cleanly and explain why Java uses TimSort for objects and Dual-Pivot QuickSort for primitives.",
      "Find the Kth Largest element in O(n) average time using randomized Quickselect.",
      "Solve Merge Intervals safely using overflow-proof Java Comparators (Integer.compare).",
    ],
    intuition: {
      title: "Sorting Pays O(n log n) Upfront to Make Everything Else O(n) or O(log n)",
      body: "Once intervals are sorted by start time, any overlapping intervals MUST sit adjacent to each other—so a single linear sweep merges them all. Similarly, sorting unlocks Binary Search (O(log n)) and Two Pointers (O(n)) without extra hash maps.",
    },
    visual: {
      id: "sorting",
      title: "Merge Sort Divide-and-Conquer Tree",
      caption:
        "Merge Sort splits recursively to depth log2(n) and merges sorted halves in O(n) per level—guaranteeing O(n log n) worst-case time and stability (equal keys keep original order).",
    },
    keyTakeaways: [
      "Merge Sort guarantees O(n log n) worst-case and is STABLE (O(n) space); Quick Sort is O(1)/O(log n) stack space, unstable, and O(n^2) worst-case unless randomized.",
      "Java's Arrays.sort(int[]) uses Dual-Pivot QuickSort (primitives don't need stability); Arrays.sort(Object[]) / Collections.sort uses TimSort (stable, O(n) on nearly-sorted runs).",
      "NEVER write `(a, b) -> a - b` in a Java Comparator—it overflows on large negative/positive ints; always use `Integer.compare(a, b)`.",
      "Quickselect finds the Kth order statistic in O(n) average time (O(n^2) worst-case mitigated by random pivot selection).",
    ],
    sections: [
      {
        heading: "1. Sorting Algorithms Comparison & Pattern Signals",
        body: "Know the exact trade-off table cold—interviewers frequently ask why you'd pick Merge Sort for linked lists / external disk sorting, or Counting Sort when values lie in a small integer range.",
        table: {
          caption: "Sorting Trade-Off Matrix",
          headers: ["Algorithm", "Average / Worst", "Extra Space", "Stable?", "Best Used For"],
          rows: [
            ["Merge Sort", "O(n log n) / O(n log n)", "O(n) (O(1) on LL)", "Yes", "Linked lists, external disk sort, inversion count"],
            ["Quick Sort", "O(n log n) / O(n^2)", "O(log n) stack", "No", "In-memory primitive arrays (great cache locality)"],
            ["TimSort (Java Objects)", "O(n log n) / O(n log n)", "O(n)", "Yes", "Real-world partially sorted object collections"],
            ["Counting / Bucket Sort", "O(n + k) / O(n + k)", "O(n + k)", "Yes", "Small integer range or Top-K frequencies"],
          ],
        },
      },
      {
        heading: "2. Stable Divide-and-Conquer (Merge Sort)",
        body: "Recursively sort left and right halves, then merge two sorted ranges using a shared scratch buffer `tmp[]` allocated once upfront (avoiding repeated O(n) array allocations inside recursion).",
        code: {
          language: "java",
          title: "MergeSort.java",
          snippet: `public void mergeSort(int[] nums) {
  int[] tmp = new int[nums.length];
  sort(nums, tmp, 0, nums.length - 1);
}

private void sort(int[] a, int[] tmp, int lo, int hi) {
  if (lo >= hi) return;
  int mid = lo + (hi - lo) / 2;
  sort(a, tmp, lo, mid);
  sort(a, tmp, mid + 1, hi);
  merge(a, tmp, lo, mid, hi);
}

private void merge(int[] a, int[] tmp, int lo, int mid, int hi) {
  int i = lo, j = mid + 1, k = lo;
  while (i <= mid && j <= hi) {
    // <= preserves stability (left element wins ties)
    tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
  }
  while (i <= mid) tmp[k++] = a[i++];
  while (j <= hi) tmp[k++] = a[j++];
  System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
}`,
        },
      },
      {
        heading: "3. O(n) Average Selection (Randomized Quickselect)",
        body: "To find the Kth largest element without full O(n log n) sorting, partition around a random pivot and recurse ONLY into the half containing target index `n - k`. Because n + n/2 + n/4 + ... = 2n, expected runtime is O(n).",
        code: {
          language: "java",
          title: "QuickselectKthLargest.java",
          snippet: `private final Random rng = new Random();

public int findKthLargest(int[] nums, int k) {
  int target = nums.length - k;
  int lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    int p = partition(nums, lo, hi);
    if (p == target) return nums[p];
    if (p < target) lo = p + 1;
    else hi = p - 1;
  }
  return -1;
}

private int partition(int[] a, int lo, int hi) {
  int pivotIdx = lo + rng.nextInt(hi - lo + 1);
  swap(a, pivotIdx, hi);
  int pivot = a[hi], store = lo;
  for (int i = lo; i < hi; i++) {
    if (a[i] <= pivot) swap(a, store++, i);
  }
  swap(a, store, hi);
  return store;
}

private void swap(int[] a, int i, int j) {
  int t = a[i]; a[i] = a[j]; a[j] = t;
}`,
        },
      },
      {
        heading: "4. Custom Comparators & Merge Intervals",
        body: "Sort intervals by start time using `Integer.compare(a[0], b[0])`. Maintain the current merged interval; if the next interval's start <= current end, extend current end to `Math.max(cur[1], next[1])`; otherwise append a new interval.",
        callout: {
          type: "example",
          title: "Dry-Run: [[1,3], [8,10], [2,6], [15,18]]",
          body: "Sort by start -> [[1,3], [2,6], [8,10], [15,18]]. Start with [1,3]. Next [2,6]: 2 <= 3 -> merge to [1,6]. Next [8,10]: 8 > 6 -> emit [8,10]. Next [15,18]: 15 > 10 -> emit [15,18]. Output: [[1,6],[8,10],[15,18]].",
        },
        code: {
          language: "java",
          title: "MergeIntervals.java",
          snippet: `public int[][] merge(int[][] intervals) {
  Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
  List<int[]> merged = new ArrayList<>();

  for (int[] cur : intervals) {
    if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < cur[0]) {
      merged.add(new int[] { cur[0], cur[1] });
    } else {
      int[] last = merged.get(merged.size() - 1);
      last[1] = Math.max(last[1], cur[1]);
    }
  }
  return merged.toArray(new int[0][]);
}`,
        },
      },
    ],
    glossary: [
      {
        term: "Stable Sort",
        definition:
          "Preserves the original relative order of elements with equal sort keys (essential for multi-key sorting).",
      },
      {
        term: "Quickselect",
        definition:
          "Partition-based selection algorithm that finds the Kth smallest/largest element in O(n) expected time.",
      },
    ],
    interviewScript:
      "\"I'll sort intervals by start time with Integer.compare to avoid subtraction overflow—costing O(n log n)—then perform a single linear sweep merging whenever next.start <= last.end. If the problem instead asks for the Kth largest element without full ordering, I can use randomized Quickselect in O(n) average time or a size-K min-heap in O(n log k).\"",
    interviewPitfalls: [
      "Writing `(a, b) -> a[0] - b[0]` in Java Comparators—overflows when comparing Integer.MIN_VALUE and positive ints.",
      "Forgetting `Math.max(last[1], cur[1])` in Merge Intervals when a wider interval completely encloses a narrower one (e.g., [1, 10] followed by [2, 5]).",
      "Using deterministic last-element pivot in Quickselect without randomization, which hits O(n^2) on already-sorted input.",
    ],
    quickCheck: [
      {
        question:
          "Why is `(a, b) -> Integer.compare(a, b)` safer than `(a, b) -> a - b` in a Java Comparator?",
        options: [
          "Integer.compare is O(log n)",
          "`a - b` can silently overflow 32-bit signed int (e.g., -2,000,000,000 - 2,000,000,000 wraps positive), violating Comparator transitivity",
          "Java 21 deprecated subtraction in lambdas",
          "Integer.compare handles null automatically",
        ],
        correctIndex: 1,
        explanation:
          "Signed 32-bit overflow flips the sign of `a - b`, causing TimSort to throw IllegalArgumentException: Comparison method violates its general contract!",
      },
      {
        question:
          "Which sorting algorithm guarantees O(n log n) worst-case time AND stability?",
        options: [
          "Quick Sort",
          "Heap Sort",
          "Merge Sort",
          "Selection Sort",
        ],
        correctIndex: 2,
        explanation:
          "Merge Sort is both stable (when ties pick the left half) and guaranteed O(n log n) in all cases.",
      },
    ],
    linkedQuestionId: "alg-basic-sorting",
    references: [
      {
        label: "Java 21 Arrays.sort Specification",
        url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html",
      },
    ],
  },
];
