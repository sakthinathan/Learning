import type {
  CodingSnippet,
  CurriculumDay,
  CurriculumModule,
  DayProblem,
  McqItem,
  OpenSourceLink,
} from '../types/portal';

const COMMON_DSA_LINKS: Record<string, OpenSourceLink> = {
  neetcode: { label: 'NeetCode 150', url: 'https://neetcode.io/practice', category: 'DSA' },
  neetcodeYt: { label: 'YouTube: NeetCode', url: 'https://www.youtube.com/@NeetCode', category: 'DSA' },
  striver: { label: 'Striver A2Z Sheet', url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2', category: 'DSA' },
  striverYt: { label: 'YouTube: takeUforward', url: 'https://www.youtube.com/@takeUforward', category: 'DSA' },
  w3Java: { label: 'W3Schools: Java', url: 'https://www.w3schools.com/java/java_hashmap.asp', category: 'DSA' },
  gfgDsa: { label: 'GeeksforGeeks: DSA', url: 'https://www.geeksforgeeks.org/dsa/dsa-tutorial-learn-data-structures-and-algorithms/', category: 'DSA' },
  baeldungJava: { label: 'Baeldung: Java', url: 'https://www.baeldung.com/java-collections', category: 'DSA' },
  cpAlgo: { label: 'CP-Algorithms', url: 'https://cp-algorithms.com/', category: 'DSA' },
  visualgo: { label: 'VisuAlgo', url: 'https://visualgo.net/en', category: 'DSA' },
  javaDocs: { label: 'Oracle Java 21 Docs', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/', category: 'DSA' },
  sysDesign: { label: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', category: 'DSA' },
  byteByteGoYt: { label: 'YouTube: ByteByteGo', url: 'https://www.youtube.com/@ByteByteGo', category: 'DSA' },
};

const COMMON_AI_LINKS: Record<string, OpenSourceLink> = {
  springAi: { label: 'Spring AI Reference', url: 'https://docs.spring.io/spring-ai/reference/', category: 'AI' },
  danVegaYt: { label: 'YouTube: Dan Vega (Spring AI)', url: 'https://www.youtube.com/@DanVega', category: 'AI' },
  geminiJava: { label: 'Google Gen AI Java SDK', url: 'https://github.com/googleapis/java-genai', category: 'AI' },
  pgvector: { label: 'PGVector Docs', url: 'https://github.com/pgvector/pgvector', category: 'AI' },
  w3React: { label: 'W3Schools: React', url: 'https://www.w3schools.com/react/', category: 'AI' },
  reactTs: { label: 'React TypeScript Cheatsheet', url: 'https://react-typescript-cheatsheet.netlify.app/', category: 'AI' },
  baeldungSpringAi: { label: 'Baeldung: Spring AI', url: 'https://www.baeldung.com/spring-ai', category: 'AI' },
};

const COMMON_COMM_LINKS: Record<string, OpenSourceLink> = {
  starGuide: { label: 'Googleyness & STAR Guide', url: 'https://www.techinterviewhandbook.org/behavioral-interview/', category: 'COMM' },
  engComm: { label: 'StaffEng Communication', url: 'https://staffeng.com/guides/', category: 'COMM' },
  pramp: { label: 'Pramp Live Mocks', url: 'https://www.pramp.com/', category: 'COMM' },
};

const SNIPPETS: Record<string, CodingSnippet> = {
  'm1-w1': {
    prompt: 'Implement a frequency map builder using Java HashMap.computeIfAbsent to group anagrams by sorted key without null checks.',
    language: 'java',
    starterCode: `import java.util.*;

public class AnagramGrouper {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> map = new HashMap<>();
        // TODO: Sort each string's char array and use computeIfAbsent
        return new ArrayList<>(map.values());
    }
}`,
    solution: `import java.util.*;

public class AnagramGrouper {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> map = new HashMap<>();
        for (String s : strs) {
            char[] chars = s.toCharArray();
            Arrays.sort(chars);
            String key = new String(chars);
            map.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(map.values());
    }
}`,
    hint: 'Convert each string with s.toCharArray(), call Arrays.sort(chars), and chain .add(s) directly onto map.computeIfAbsent(key, k -> new ArrayList<>()).',
  },
  'm1-w3': {
    prompt: 'Write the Daily Temperatures monotonic decreasing stack using Java ArrayDeque<Integer> (storing indices, never java.util.Stack).',
    language: 'java',
    starterCode: `import java.util.*;

public class DailyTemperatures {
    public int[] dailyTemperatures(int[] temps) {
        int[] res = new int[temps.length];
        Deque<Integer> stack = new ArrayDeque<>();
        // TODO: Pop indices whose temperature < temps[i]
        return res;
    }
}`,
    solution: `import java.util.*;

public class DailyTemperatures {
    public int[] dailyTemperatures(int[] temps) {
        int[] res = new int[temps.length];
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < temps.length; i++) {
            while (!stack.isEmpty() && temps[stack.peek()] < temps[i]) {
                int prevIdx = stack.pop();
                res[prevIdx] = i - prevIdx;
            }
            stack.push(i);
        }
        return res;
    }
}`,
    hint: 'Store array indices in Deque<Integer>. While !stack.isEmpty() && temps[stack.peek()] < temps[i], pop prevIdx and set res[prevIdx] = i - prevIdx.',
  },
  'm1-w4': {
    prompt: 'Implement lowerBound binary search in Java: find the smallest index i in sorted nums where nums[i] >= target (return nums.length if none).',
    language: 'java',
    starterCode: `public class BinarySearchBounds {
    public int lowerBound(int[] nums, int target) {
        int lo = 0, hi = nums.length;
        // TODO: Invariant [lo, hi)
        return lo;
    }
}`,
    solution: `public class BinarySearchBounds {
    public int lowerBound(int[] nums, int target) {
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] >= target) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        return lo;
    }
}`,
    hint: 'Use half-open interval [lo, hi) with hi = nums.length and while (lo < hi). Avoid (lo + hi) / 2 overflow with lo + (hi - lo) / 2.',
  },
  'm1-w5': {
    prompt: 'Configure a Spring AI ChatClient call that returns a strongly-typed Java record (Structured Output) using .entity(ReviewSummary.class).',
    language: 'java',
    starterCode: `import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class CodeReviewAiService {
    public record ReviewSummary(String riskLevel, int complexityScore, String summary) {}
    private final ChatClient chatClient;

    public CodeReviewAiService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    public ReviewSummary analyzeDiff(String gitDiff) {
        // TODO: Use chatClient.prompt().system(...).user(...).call().entity(...)
        return null;
    }
}`,
    solution: `import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class CodeReviewAiService {
    public record ReviewSummary(String riskLevel, int complexityScore, String summary) {}
    private final ChatClient chatClient;

    public CodeReviewAiService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    public ReviewSummary analyzeDiff(String gitDiff) {
        return chatClient.prompt()
            .system("You are a senior Google code reviewer. Respond concisely.")
            .user(u -> u.text("Analyze this diff:\\n{diff}").param("diff", gitDiff))
            .call()
            .entity(ReviewSummary.class);
    }
}`,
    hint: 'Chain .prompt().system(...).user(...).call().entity(ReviewSummary.class) on ChatClient.',
  },
  'm2-w6': {
    prompt: 'Implement Lowest Common Ancestor (LCA) of a Binary Tree in Java using post-order recursion.',
    language: 'java',
    starterCode: `public class LCA {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        // TODO: Base case + left/right recursive calls
        return null;
    }
}`,
    solution: `public class LCA {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) return root;
        return left != null ? left : right;
    }
}`,
    hint: 'If root is null, p, or q, return root. If both left and right subtrees return non-null, root is the split point (LCA).',
  },
  'm2-w8': {
    prompt: 'Implement a Trie (Prefix Tree) insert and startsWith in Java using a fixed 26-slot children array.',
    language: 'java',
    starterCode: `public class Trie {
    private static class Node {
        Node[] children = new Node[26];
        boolean isWord;
    }
    private final Node root = new Node();

    public void insert(String word) {
        // TODO
    }

    public boolean startsWith(String prefix) {
        // TODO
        return false;
    }
}`,
    solution: `public class Trie {
    private static class Node {
        Node[] children = new Node[26];
        boolean isWord;
    }
    private final Node root = new Node();

    public void insert(String word) {
        Node curr = root;
        for (char c : word.toCharArray()) {
            int idx = c - 'a';
            if (curr.children[idx] == null) curr.children[idx] = new Node();
            curr = curr.children[idx];
        }
        curr.isWord = true;
    }

    public boolean startsWith(String prefix) {
        Node curr = root;
        for (char c : prefix.toCharArray()) {
            int idx = c - 'a';
            if (curr.children[idx] == null) return false;
            curr = curr.children[idx];
        }
        return true;
    }
}`,
    hint: 'Index into children with c - \'a\'. For insert, allocate new Node() when null and set curr.isWord = true at the end.',
  },
  'm3-w10': {
    prompt: 'Implement K Closest Points to Origin using a Java PriorityQueue max-heap of size K with a custom lambda comparator.',
    language: 'java',
    starterCode: `import java.util.*;

public class KClosest {
    public int[][] kClosest(int[][] points, int k) {
        // TODO: Max-heap ordered by squared distance descending
        return new int[0][];
    }
}`,
    solution: `import java.util.*;

public class KClosest {
    public int[][] kClosest(int[][] points, int k) {
        PriorityQueue<int[]> maxHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(b[0]*b[0] + b[1]*b[1], a[0]*a[0] + a[1]*a[1])
        );
        for (int[] p : points) {
            maxHeap.offer(p);
            if (maxHeap.size() > k) maxHeap.poll();
        }
        return maxHeap.toArray(new int[k][]);
    }
}`,
    hint: 'Use Integer.compare(distB, distA) to make a max-heap so the farthest point is evicted whenever size > k.',
  },
  'm3-w12': {
    prompt: 'Write a Spring AI PGVector similarity search query with topK and similarityThreshold.',
    language: 'java',
    starterCode: `import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import java.util.List;

public class RagRetriever {
    private final VectorStore vectorStore;
    public RagRetriever(VectorStore vectorStore) { this.vectorStore = vectorStore; }

    public List<Document> searchDocs(String query) {
        // TODO: Build SearchRequest with topK(5) and similarityThreshold(0.75)
        return List.of();
    }
}`,
    solution: `import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import java.util.List;

public class RagRetriever {
    private final VectorStore vectorStore;
    public RagRetriever(VectorStore vectorStore) { this.vectorStore = vectorStore; }

    public List<Document> searchDocs(String query) {
        SearchRequest request = SearchRequest.builder()
            .query(query)
            .topK(5)
            .similarityThreshold(0.75)
            .build();
        return vectorStore.similaritySearch(request);
    }
}`,
    hint: 'Use SearchRequest.builder().query(query).topK(5).similarityThreshold(0.75).build() and pass to vectorStore.similaritySearch(request).',
  },
  'm4-w15': {
    prompt: 'Implement Disjoint Set (Union-Find) in Java with path compression and union by rank.',
    language: 'java',
    starterCode: `public class UnionFind {
    private final int[] parent;
    private final int[] rank;

    public UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
    }

    public int find(int x) {
        // TODO: Path compression
        return x;
    }

    public boolean union(int a, int b) {
        // TODO: Union by rank
        return false;
    }
}`,
    solution: `public class UnionFind {
    private final int[] parent;
    private final int[] rank;

    public UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
    }

    public int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }

    public boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (rank[ra] < rank[rb]) parent[ra] = rb;
        else if (rank[ra] > rank[rb]) parent[rb] = ra;
        else { parent[rb] = ra; rank[ra]++; }
        return true;
    }
}`,
    hint: 'In find(x), assign parent[x] = find(parent[x]). In union(a, b), attach the smaller-rank root under the larger-rank root.',
  },
  'm4-w16': {
    prompt: 'Implement Dijkstra shortest path in Java using a PriorityQueue<int[]> min-heap storing {node, distance}.',
    language: 'java',
    starterCode: `import java.util.*;

public class Dijkstra {
    public int[] shortestPaths(int n, List<List<int[]>> adj, int src) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        // TODO: PriorityQueue<int[]> ordered by dist ascending + lazy deletion check
        return dist;
    }
}`,
    solution: `import java.util.*;

public class Dijkstra {
    public int[] shortestPaths(int n, List<List<int[]>> adj, int src) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[src] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[1]));
        pq.offer(new int[]{src, 0});
        while (!pq.isEmpty()) {
            int[] curr = pq.poll();
            int u = curr[0], d = curr[1];
            if (d > dist[u]) continue;
            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    pq.offer(new int[]{v, dist[v]});
                }
            }
        }
        return dist;
    }
}`,
    hint: 'Always add the stale-entry guard `if (d > dist[u]) continue;` right after pq.poll().',
  },
  'm5-w19': {
    prompt: 'Implement 0/1 Knapsack (Partition Equal Subset Sum) in Java using a 1D boolean DP array iterating capacity backwards.',
    language: 'java',
    starterCode: `public class PartitionSubset {
    public boolean canPartition(int[] nums) {
        int sum = 0;
        for (int n : nums) sum += n;
        if (sum % 2 != 0) return false;
        int target = sum / 2;
        boolean[] dp = new boolean[target + 1];
        dp[0] = true;
        // TODO: Iterate s from target down to num
        return dp[target];
    }
}`,
    solution: `public class PartitionSubset {
    public boolean canPartition(int[] nums) {
        int sum = 0;
        for (int n : nums) sum += n;
        if (sum % 2 != 0) return false;
        int target = sum / 2;
        boolean[] dp = new boolean[target + 1];
        dp[0] = true;
        for (int num : nums) {
            for (int s = target; s >= num; s--) {
                dp[s] = dp[s] || dp[s - num];
            }
        }
        return dp[target];
    }
}`,
    hint: 'Iterating s backwards from target down to num prevents reusing the same item multiple times in 0/1 Knapsack.',
  },
  'm5-w21': {
    prompt: 'Write a React TypeScript custom hook useSseStream that consumes a POST SSE stream via fetch + ReadableStream with AbortController cleanup.',
    language: 'typescript',
    starterCode: `import { useState, useRef, useCallback } from 'react';

export function useSseStream(url: string) {
  const [tokens, setTokens] = useState('');
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const start = useCallback(async (prompt: string) => {
    // TODO: Abort previous, fetch POST, read response.body.getReader()
  }, [url]);

  return { tokens, streaming, start, stop: () => abortRef.current?.abort() };
}`,
    solution: `import { useState, useRef, useCallback } from 'react';

export function useSseStream(url: string) {
  const [tokens, setTokens] = useState('');
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const start = useCallback(async (prompt: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setTokens('');
    setStreaming(true);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
        signal: controller.signal,
      });
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      while (reader) {
        const { value, done } = await reader.read();
        if (done) break;
        setTokens((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } finally {
      setStreaming(false);
    }
  }, [url]);

  return { tokens, streaming, start, stop: () => abortRef.current?.abort() };
}`,
    hint: 'EventSource only supports GET. Use fetch() with AbortController + res.body.getReader() + TextDecoder({ stream: true }).',
  },
};

interface WeekBlueprint {
  week: number;
  month: number;
  title: string;
  dsaTopics: string[];
  aiTopic: string;
  commGoal: string;
  links: OpenSourceLink[];
  problems: DayProblem[];
}

const WEEK_BLUEPRINTS: WeekBlueprint[] = [
  {
    week: 1, month: 1,
    title: 'Java Collections, Big-O & Hashing Foundations',
    dsaTopics: ['Java HashMap & HashSet Internals', 'ArrayList vs ArrayDeque', 'Prefix Sums'],
    aiTopic: 'LLM Tokens, Context Windows & Gemini / Spring AI Project Setup',
    commGoal: 'Daily Standup: Context -> Action -> Result in under 45s',
    links: [COMMON_DSA_LINKS.javaDocs, COMMON_DSA_LINKS.neetcode, COMMON_AI_LINKS.springAi, COMMON_AI_LINKS.geminiJava],
    problems: [
      { name: 'Two Sum', difficulty: 'Easy', url: 'https://leetcode.com/problems/two-sum/' },
      { name: 'Contains Duplicate', difficulty: 'Easy', url: 'https://leetcode.com/problems/contains-duplicate/' },
      { name: 'Valid Anagram', difficulty: 'Easy', url: 'https://leetcode.com/problems/valid-anagram/' },
      { name: 'Group Anagrams', difficulty: 'Medium', url: 'https://leetcode.com/problems/group-anagrams/' },
      { name: 'Top K Frequent Elements', difficulty: 'Medium', url: 'https://leetcode.com/problems/top-k-frequent-elements/' },
    ],
  },
  {
    week: 2, month: 1,
    title: 'Prefix Sums & Two Pointers',
    dsaTopics: ['1D/2D Prefix Sums', 'Opposite-Direction Two Pointers', 'Fast & Slow Pointers'],
    aiTopic: 'Prompt Engineering & Structured JSON Outputs with Spring AI BeanOutputConverter',
    commGoal: 'Clarify Phase: Ask 3 constraint questions before writing code',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_DSA_LINKS.striver, COMMON_AI_LINKS.springAi],
    problems: [
      { name: 'Valid Palindrome', difficulty: 'Easy', url: 'https://leetcode.com/problems/valid-palindrome/' },
      { name: 'Two Sum II', difficulty: 'Medium', url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/' },
      { name: '3Sum', difficulty: 'Medium', url: 'https://leetcode.com/problems/3sum/' },
      { name: 'Container With Most Water', difficulty: 'Medium', url: 'https://leetcode.com/problems/container-with-most-water/' },
      { name: 'Subarray Sum Equals K', difficulty: 'Medium', url: 'https://leetcode.com/problems/subarray-sum-equals-k/' },
    ],
  },
  {
    week: 3, month: 1,
    title: 'Sliding Window & Monotonic Stacks',
    dsaTopics: ['Fixed & Variable Sliding Window', 'ArrayDeque Monotonic Stack', 'Next Greater Element'],
    aiTopic: 'Spring Boot REST Controller for AI Chat + React TypeScript API Client',
    commGoal: 'Plan Phase: State brute-force vs optimal time/space aloud',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_DSA_LINKS.visualgo, COMMON_AI_LINKS.reactTs],
    problems: [
      { name: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/' },
      { name: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
      { name: 'Minimum Window Substring', difficulty: 'Hard', url: 'https://leetcode.com/problems/minimum-window-substring/' },
      { name: 'Valid Parentheses', difficulty: 'Easy', url: 'https://leetcode.com/problems/valid-parentheses/' },
      { name: 'Daily Temperatures', difficulty: 'Medium', url: 'https://leetcode.com/problems/daily-temperatures/' },
    ],
  },
  {
    week: 4, month: 1,
    title: 'Binary Search & Search on Answer Space',
    dsaTopics: ['Lower/Upper Bound Invariants', 'Rotated Sorted Arrays', 'Binary Search on Answer'],
    aiTopic: 'Month 1 Integration: Gemini Java SDK + Spring AI Structured Code Reviewer',
    commGoal: 'Month 1 Googleyness STAR Drill: Handling Ambiguity',
    links: [COMMON_DSA_LINKS.striver, COMMON_DSA_LINKS.cpAlgo, COMMON_COMM_LINKS.starGuide],
    problems: [
      { name: 'Binary Search', difficulty: 'Easy', url: 'https://leetcode.com/problems/binary-search/' },
      { name: 'Search in Rotated Sorted Array', difficulty: 'Medium', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
      { name: 'Koko Eating Bananas', difficulty: 'Medium', url: 'https://leetcode.com/problems/koko-eating-bananas/' },
      { name: 'Find Minimum in Rotated Sorted Array', difficulty: 'Medium', url: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/' },
      { name: 'Median of Two Sorted Arrays', difficulty: 'Hard', url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/' },
    ],
  },
  {
    week: 5, month: 1,
    title: 'Linked Lists & Pointer Manipulation',
    dsaTopics: ['Dummy Head Pattern', 'In-Place Reversal', 'LRU Cache (HashMap + DLL)'],
    aiTopic: 'Spring AI ChatMemory & In-Memory Conversation History',
    commGoal: 'Code Phase: Narrate invariants while writing pointer updates',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_DSA_LINKS.visualgo, COMMON_AI_LINKS.springAi],
    problems: [
      { name: 'Reverse Linked List', difficulty: 'Easy', url: 'https://leetcode.com/problems/reverse-linked-list/' },
      { name: 'Merge Two Sorted Lists', difficulty: 'Easy', url: 'https://leetcode.com/problems/merge-two-sorted-lists/' },
      { name: 'Reorder List', difficulty: 'Medium', url: 'https://leetcode.com/problems/reorder-list/' },
      { name: 'Remove Nth Node From End', difficulty: 'Medium', url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/' },
      { name: 'LRU Cache', difficulty: 'Medium', url: 'https://leetcode.com/problems/lru-cache/' },
    ],
  },
  {
    week: 6, month: 2,
    title: 'Binary Trees: Traversals & LCA',
    dsaTopics: ['DFS Pre/In/Post-Order', 'BFS Level Order', 'Lowest Common Ancestor'],
    aiTopic: 'React TypeScript Multi-Turn Chat UI with Markdown & Optimistic Updates',
    commGoal: 'Test Phase: Dry-run edge cases (null, single node, skewed tree)',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_DSA_LINKS.striver, COMMON_AI_LINKS.reactTs],
    problems: [
      { name: 'Invert Binary Tree', difficulty: 'Easy', url: 'https://leetcode.com/problems/invert-binary-tree/' },
      { name: 'Maximum Depth of Binary Tree', difficulty: 'Easy', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/' },
      { name: 'Binary Tree Level Order Traversal', difficulty: 'Medium', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
      { name: 'Lowest Common Ancestor of a Binary Tree', difficulty: 'Medium', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/' },
      { name: 'Binary Tree Right Side View', difficulty: 'Medium', url: 'https://leetcode.com/problems/binary-tree-right-side-view/' },
    ],
  },
  {
    week: 7, month: 2,
    title: 'Binary Trees: Path Sums & Serialization',
    dsaTopics: ['Tree Diameter & Max Path Sum', 'Serialize/Deserialize', 'Construct from Preorder+Inorder'],
    aiTopic: 'Persistent Chat Memory with PostgreSQL & Spring AI JDBC Repository',
    commGoal: 'Code Review Comm: Writing crisp, actionable PR comments',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_COMM_LINKS.engComm, COMMON_AI_LINKS.springAi],
    problems: [
      { name: 'Diameter of Binary Tree', difficulty: 'Easy', url: 'https://leetcode.com/problems/diameter-of-binary-tree/' },
      { name: 'Construct Binary Tree from Preorder and Inorder', difficulty: 'Medium', url: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/' },
      { name: 'Binary Tree Maximum Path Sum', difficulty: 'Hard', url: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/' },
      { name: 'Serialize and Deserialize Binary Tree', difficulty: 'Hard', url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/' },
      { name: 'Subtree of Another Tree', difficulty: 'Easy', url: 'https://leetcode.com/problems/subtree-of-another-tree/' },
    ],
  },
  {
    week: 8, month: 2,
    title: 'Binary Search Trees & Tries',
    dsaTopics: ['BST Inorder Property', 'Validate BST', 'Trie Prefix Tree'],
    aiTopic: 'Month 2 Milestone: Full-Stack Multi-Turn AI Chat App (Spring AI + React TS)',
    commGoal: 'Month 2 Googleyness STAR Drill: Disagreement & Alignment',
    links: [COMMON_DSA_LINKS.striver, COMMON_COMM_LINKS.starGuide, COMMON_AI_LINKS.reactTs],
    problems: [
      { name: 'Validate Binary Search Tree', difficulty: 'Medium', url: 'https://leetcode.com/problems/validate-binary-search-tree/' },
      { name: 'Kth Smallest Element in a BST', difficulty: 'Medium', url: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/' },
      { name: 'Implement Trie (Prefix Tree)', difficulty: 'Medium', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/' },
      { name: 'Design Add and Search Words', difficulty: 'Medium', url: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/' },
      { name: 'Word Search II', difficulty: 'Hard', url: 'https://leetcode.com/problems/word-search-ii/' },
    ],
  },
  {
    week: 9, month: 3,
    title: 'Heaps & PriorityQueues (Part 1)',
    dsaTopics: ['Min/Max Heap in Java', 'K-th Largest / Closest', 'Custom Lambda Comparators'],
    aiTopic: 'Vector Embeddings & Cosine Similarity Fundamentals',
    commGoal: 'Vocalize trade-offs: O(N log K) Heap vs O(N) Quickselect',
    links: [COMMON_DSA_LINKS.javaDocs, COMMON_DSA_LINKS.neetcode, COMMON_AI_LINKS.pgvector],
    problems: [
      { name: 'Kth Largest Element in a Stream', difficulty: 'Easy', url: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/' },
      { name: 'Last Stone Weight', difficulty: 'Easy', url: 'https://leetcode.com/problems/last-stone-weight/' },
      { name: 'Kth Largest Element in an Array', difficulty: 'Medium', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/' },
      { name: 'Task Scheduler', difficulty: 'Medium', url: 'https://leetcode.com/problems/task-scheduler/' },
      { name: 'Merge K Sorted Lists', difficulty: 'Hard', url: 'https://leetcode.com/problems/merge-k-sorted-lists/' },
    ],
  },
  {
    week: 10, month: 3,
    title: 'Heaps: Two-Heaps & K-Way Merge',
    dsaTopics: ['Two-Heap Median Pattern', 'K-Closest Points', 'Stream Processing'],
    aiTopic: 'Dockerizing PostgreSQL + PGVector Extension & Spring AI VectorStore',
    commGoal: 'Design Doc Comm: Explaining architecture in 2 minutes',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_AI_LINKS.pgvector, COMMON_AI_LINKS.springAi],
    problems: [
      { name: 'K Closest Points to Origin', difficulty: 'Medium', url: 'https://leetcode.com/problems/k-closest-points-to-origin/' },
      { name: 'Find Median from Data Stream', difficulty: 'Hard', url: 'https://leetcode.com/problems/find-median-from-data-stream/' },
      { name: 'Reorganize String', difficulty: 'Medium', url: 'https://leetcode.com/problems/reorganize-string/' },
      { name: 'Design Twitter', difficulty: 'Medium', url: 'https://leetcode.com/problems/design-twitter/' },
      { name: 'Top K Frequent Words', difficulty: 'Medium', url: 'https://leetcode.com/problems/top-k-frequent-words/' },
    ],
  },
  {
    week: 11, month: 3,
    title: 'Backtracking: Subsets, Permutations & Combinations',
    dsaTopics: ['Decision Tree & Pruning', 'Choose / Explore / Unchoose', 'Duplicate Skipping'],
    aiTopic: 'Document Chunking Strategies & Metadata Filtering in RAG',
    commGoal: 'Complexity Analysis: Explaining exponential branching factors clearly',
    links: [COMMON_DSA_LINKS.striver, COMMON_DSA_LINKS.visualgo, COMMON_AI_LINKS.springAi],
    problems: [
      { name: 'Subsets', difficulty: 'Medium', url: 'https://leetcode.com/problems/subsets/' },
      { name: 'Combination Sum', difficulty: 'Medium', url: 'https://leetcode.com/problems/combination-sum/' },
      { name: 'Permutations', difficulty: 'Medium', url: 'https://leetcode.com/problems/permutations/' },
      { name: 'Subsets II', difficulty: 'Medium', url: 'https://leetcode.com/problems/subsets-ii/' },
      { name: 'Letter Combinations of a Phone Number', difficulty: 'Medium', url: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/' },
    ],
  },
  {
    week: 12, month: 3,
    title: 'Backtracking Constraints, Intervals & Greedy',
    dsaTopics: ['N-Queens & Word Search', 'Merge/Insert Intervals', 'Jump Game & Gas Station'],
    aiTopic: 'Month 3 Milestone: Spring AI QuestionAnswerAdvisor + PGVector RAG Pipeline',
    commGoal: 'Month 3 Googleyness STAR Drill: Ownership Under Pressure',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_AI_LINKS.pgvector, COMMON_COMM_LINKS.starGuide],
    problems: [
      { name: 'Word Search', difficulty: 'Medium', url: 'https://leetcode.com/problems/word-search/' },
      { name: 'N-Queens', difficulty: 'Hard', url: 'https://leetcode.com/problems/n-queens/' },
      { name: 'Merge Intervals', difficulty: 'Medium', url: 'https://leetcode.com/problems/merge-intervals/' },
      { name: 'Insert Interval', difficulty: 'Medium', url: 'https://leetcode.com/problems/insert-interval/' },
      { name: 'Jump Game', difficulty: 'Medium', url: 'https://leetcode.com/problems/jump-game/' },
    ],
  },
  {
    week: 13, month: 4,
    title: 'Graphs: Grid BFS & DFS',
    dsaTopics: ['4-Directional Grid Traversal', 'Multi-Source BFS', 'Flood Fill & Islands'],
    aiTopic: 'Document Ingestion Pipeline (PDF/Markdown) via Spring AI ETL',
    commGoal: 'Incident Comm: Status, Impact, Mitigation, ETA',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_DSA_LINKS.visualgo, COMMON_AI_LINKS.springAi],
    problems: [
      { name: 'Number of Islands', difficulty: 'Medium', url: 'https://leetcode.com/problems/number-of-islands/' },
      { name: 'Max Area of Island', difficulty: 'Medium', url: 'https://leetcode.com/problems/max-area-of-island/' },
      { name: 'Rotting Oranges', difficulty: 'Medium', url: 'https://leetcode.com/problems/rotting-oranges/' },
      { name: 'Pacific Atlantic Water Flow', difficulty: 'Medium', url: 'https://leetcode.com/problems/pacific-atlantic-water-flow/' },
      { name: 'Clone Graph', difficulty: 'Medium', url: 'https://leetcode.com/problems/clone-graph/' },
    ],
  },
  {
    week: 14, month: 4,
    title: 'Graphs: Topological Sort & Cycle Detection',
    dsaTopics: ['Kahn’s Algorithm (In-Degree BFS)', '3-Color DFS Cycle Detection', 'Alien Dictionary'],
    aiTopic: 'React Citations UI: Linking LLM Answers Back to Source Chunks',
    commGoal: 'Pair-Programming Comm: Thinking aloud cleanly without stalling',
    links: [COMMON_DSA_LINKS.cpAlgo, COMMON_DSA_LINKS.striver, COMMON_AI_LINKS.reactTs],
    problems: [
      { name: 'Course Schedule', difficulty: 'Medium', url: 'https://leetcode.com/problems/course-schedule/' },
      { name: 'Course Schedule II', difficulty: 'Medium', url: 'https://leetcode.com/problems/course-schedule-ii/' },
      { name: 'Find Eventual Safe States', difficulty: 'Medium', url: 'https://leetcode.com/problems/find-eventual-safe-states/' },
      { name: 'Word Ladder', difficulty: 'Hard', url: 'https://leetcode.com/problems/word-ladder/' },
      { name: 'Minimum Height Trees', difficulty: 'Medium', url: 'https://leetcode.com/problems/minimum-height-trees/' },
    ],
  },
  {
    week: 15, month: 4,
    title: 'Graphs: Union-Find (Disjoint Set)',
    dsaTopics: ['Path Compression', 'Union by Rank/Size', 'Connected Components'],
    aiTopic: 'RAG Evaluation: Groundedness, Relevance & Hallucination Guardrails',
    commGoal: 'Clarifying Ambiguous Specs with Product/PM Partners',
    links: [COMMON_DSA_LINKS.cpAlgo, COMMON_DSA_LINKS.neetcode, COMMON_COMM_LINKS.engComm],
    problems: [
      { name: 'Number of Connected Components', difficulty: 'Medium', url: 'https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/' },
      { name: 'Redundant Connection', difficulty: 'Medium', url: 'https://leetcode.com/problems/redundant-connection/' },
      { name: 'Accounts Merge', difficulty: 'Medium', url: 'https://leetcode.com/problems/accounts-merge/' },
      { name: 'Graph Valid Tree', difficulty: 'Medium', url: 'https://leetcode.com/problems/graph-valid-tree/' },
      { name: 'Longest Consecutive Sequence', difficulty: 'Medium', url: 'https://leetcode.com/problems/longest-consecutive-sequence/' },
    ],
  },
  {
    week: 16, month: 4,
    title: 'Graphs: Shortest Paths (Dijkstra) & MST',
    dsaTopics: ['Dijkstra with PriorityQueue', 'Bellman-Ford / Negative Weights', 'Prim’s & Kruskal’s MST'],
    aiTopic: 'Month 4 Milestone: Document Q&A App with Clickable Citations',
    commGoal: 'Month 4 Googleyness STAR Drill: Mentoring & Cross-Team Impact',
    links: [COMMON_DSA_LINKS.cpAlgo, COMMON_DSA_LINKS.striver, COMMON_COMM_LINKS.starGuide],
    problems: [
      { name: 'Network Delay Time', difficulty: 'Medium', url: 'https://leetcode.com/problems/network-delay-time/' },
      { name: 'Cheapest Flights Within K Stops', difficulty: 'Medium', url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/' },
      { name: 'Path With Minimum Effort', difficulty: 'Medium', url: 'https://leetcode.com/problems/path-with-minimum-effort/' },
      { name: 'Min Cost to Connect All Points', difficulty: 'Medium', url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/' },
      { name: 'Swim in Rising Water', difficulty: 'Hard', url: 'https://leetcode.com/problems/swim-in-rising-water/' },
    ],
  },
  {
    week: 17, month: 5,
    title: 'Dynamic Programming: 1D & House Robber / Stairs',
    dsaTopics: ['Top-Down Memoization -> Bottom-Up', 'Space Optimization O(1)', 'Decode Ways'],
    aiTopic: 'Spring WebFlux Flux<String> & Server-Sent Events (SSE) Streaming',
    commGoal: 'Explaining DP state transitions concisely before coding',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_DSA_LINKS.striver, COMMON_AI_LINKS.springAi],
    problems: [
      { name: 'Climbing Stairs', difficulty: 'Easy', url: 'https://leetcode.com/problems/climbing-stairs/' },
      { name: 'House Robber', difficulty: 'Medium', url: 'https://leetcode.com/problems/house-robber/' },
      { name: 'House Robber II', difficulty: 'Medium', url: 'https://leetcode.com/problems/house-robber-ii/' },
      { name: 'Decode Ways', difficulty: 'Medium', url: 'https://leetcode.com/problems/decode-ways/' },
      { name: 'Word Break', difficulty: 'Medium', url: 'https://leetcode.com/problems/word-break/' },
    ],
  },
  {
    week: 18, month: 5,
    title: 'Dynamic Programming: LIS & Coin Change',
    dsaTopics: ['Longest Increasing Subsequence', 'Unbounded Knapsack', 'Maximum Product Subarray'],
    aiTopic: 'Java @Tool Calling in Spring AI: Exposing Domain APIs to LLMs',
    commGoal: 'Handling Hints Gracefully: Incorporating interviewer nudges',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_AI_LINKS.springAi, COMMON_COMM_LINKS.engComm],
    problems: [
      { name: 'Coin Change', difficulty: 'Medium', url: 'https://leetcode.com/problems/coin-change/' },
      { name: 'Coin Change II', difficulty: 'Medium', url: 'https://leetcode.com/problems/coin-change-ii/' },
      { name: 'Longest Increasing Subsequence', difficulty: 'Medium', url: 'https://leetcode.com/problems/longest-increasing-subsequence/' },
      { name: 'Maximum Product Subarray', difficulty: 'Medium', url: 'https://leetcode.com/problems/maximum-product-subarray/' },
      { name: 'Palindromic Substrings', difficulty: 'Medium', url: 'https://leetcode.com/problems/palindromic-substrings/' },
    ],
  },
  {
    week: 19, month: 5,
    title: 'Dynamic Programming: Partition & 0/1 Knapsack',
    dsaTopics: ['0/1 Knapsack Backwards Loop', 'Subset Sum', 'Target Sum'],
    aiTopic: 'Agentic Loops: Tool Execution, Retries & Structured Error Feedback',
    commGoal: 'Debugging Aloud: Isolating off-by-one errors systematically',
    links: [COMMON_DSA_LINKS.striver, COMMON_DSA_LINKS.cpAlgo, COMMON_AI_LINKS.geminiJava],
    problems: [
      { name: 'Partition Equal Subset Sum', difficulty: 'Medium', url: 'https://leetcode.com/problems/partition-equal-subset-sum/' },
      { name: 'Target Sum', difficulty: 'Medium', url: 'https://leetcode.com/problems/target-sum/' },
      { name: 'Last Stone Weight II', difficulty: 'Medium', url: 'https://leetcode.com/problems/last-stone-weight-ii/' },
      { name: 'Ones and Zeroes', difficulty: 'Medium', url: 'https://leetcode.com/problems/ones-and-zeroes/' },
      { name: 'Profitable Schemes', difficulty: 'Hard', url: 'https://leetcode.com/problems/profitable-schemes/' },
    ],
  },
  {
    week: 20, month: 5,
    title: 'Dynamic Programming: 2D Grid & String DP',
    dsaTopics: ['Unique Paths', 'Longest Common Subsequence', 'Edit Distance'],
    aiTopic: 'Month 5 Milestone: React SSE Token Streaming Hook + Java @Tool Calling',
    commGoal: 'Month 5 Googleyness STAR Drill: Learning from Failure',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_AI_LINKS.reactTs, COMMON_COMM_LINKS.starGuide],
    problems: [
      { name: 'Unique Paths', difficulty: 'Medium', url: 'https://leetcode.com/problems/unique-paths/' },
      { name: 'Longest Common Subsequence', difficulty: 'Medium', url: 'https://leetcode.com/problems/longest-common-subsequence/' },
      { name: 'Edit Distance', difficulty: 'Medium', url: 'https://leetcode.com/problems/edit-distance/' },
      { name: 'Distinct Subsequences', difficulty: 'Hard', url: 'https://leetcode.com/problems/distinct-subsequences/' },
      { name: 'Regular Expression Matching', difficulty: 'Hard', url: 'https://leetcode.com/problems/regular-expression-matching/' },
    ],
  },
  {
    week: 21, month: 5,
    title: 'Dynamic Programming: State Machine & Intervals',
    dsaTopics: ['Stock Cooldown State Machine', 'Burst Balloons', 'Bitmask DP Intro'],
    aiTopic: 'Capstone Kickoff: AI Engineering Docs & PR Assistant Architecture',
    commGoal: '42-Minute Mock Pacing: Never exceed 10m on Clarify + Plan',
    links: [COMMON_DSA_LINKS.striver, COMMON_AI_LINKS.springAi, COMMON_AI_LINKS.reactTs],
    problems: [
      { name: 'Best Time to Buy and Sell Stock with Cooldown', difficulty: 'Medium', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/' },
      { name: 'Burst Balloons', difficulty: 'Hard', url: 'https://leetcode.com/problems/burst-balloons/' },
      { name: 'Longest Increasing Path in a Matrix', difficulty: 'Hard', url: 'https://leetcode.com/problems/longest-increasing-path-in-a-matrix/' },
      { name: 'Interleaving String', difficulty: 'Medium', url: 'https://leetcode.com/problems/interleaving-string/' },
      { name: 'Minimum Path Sum', difficulty: 'Medium', url: 'https://leetcode.com/problems/minimum-path-sum/' },
    ],
  },
  {
    week: 22, month: 6,
    title: 'Google High-Frequency Mix (Arrays, Graphs, Trees)',
    dsaTopics: ['Google-Tagged Medium/Hard', 'Amortized O(1) Structures', 'Sweep Line'],
    aiTopic: 'Capstone Build: GitHub/Docs Ingestion + @Tool Diff Inspector',
    commGoal: 'System Design Comm: Requirements -> Bottlenecks -> Scaling',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_DSA_LINKS.sysDesign, COMMON_AI_LINKS.springAi],
    problems: [
      { name: 'Meeting Rooms II', difficulty: 'Medium', url: 'https://leetcode.com/problems/meeting-rooms-ii/' },
      { name: 'My Calendar I', difficulty: 'Medium', url: 'https://leetcode.com/problems/my-calendar-i/' },
      { name: 'Snapshot Array', difficulty: 'Medium', url: 'https://leetcode.com/problems/snapshot-array/' },
      { name: 'Logger Rate Limiter', difficulty: 'Easy', url: 'https://leetcode.com/problems/logger-rate-limiter/' },
      { name: 'Evaluate Division', difficulty: 'Medium', url: 'https://leetcode.com/problems/evaluate-division/' },
    ],
  },
  {
    week: 23, month: 6,
    title: 'System Design Basics & Distributed Primitives',
    dsaTopics: ['Rate Limiter & Consistent Hashing', 'Trie + Autocomplete System', 'Design In-Memory FS'],
    aiTopic: 'Capstone Build: React SSE Streaming UI + Inline PR Citation Drawer',
    commGoal: 'Trade-off Articulation: Latency vs Consistency vs Cost',
    links: [COMMON_DSA_LINKS.sysDesign, COMMON_DSA_LINKS.neetcode, COMMON_AI_LINKS.reactTs],
    problems: [
      { name: 'Design Search Autocomplete System', difficulty: 'Hard', url: 'https://leetcode.com/problems/design-search-autocomplete-system/' },
      { name: 'Design In-Memory File System', difficulty: 'Hard', url: 'https://leetcode.com/problems/design-in-memory-file-system/' },
      { name: 'Time Based Key-Value Store', difficulty: 'Medium', url: 'https://leetcode.com/problems/time-based-key-value-store/' },
      { name: 'Insert Delete GetRandom O(1)', difficulty: 'Medium', url: 'https://leetcode.com/problems/insert-delete-getrandom-o1/' },
      { name: 'LFU Cache', difficulty: 'Hard', url: 'https://leetcode.com/problems/lfu-cache/' },
    ],
  },
  {
    week: 24, month: 6,
    title: 'Full Timed Mocks & Weak-Spot Remediation',
    dsaTopics: ['45-Min No-IDE Coding', 'Mistake Log Drills', 'Edge Case Hardening'],
    aiTopic: 'Capstone Polish: Observability, Latency Metrics & Error Boundaries',
    commGoal: 'Googleyness Final Polish: 6 Core STAR Stories Ready',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_COMM_LINKS.starGuide, COMMON_DSA_LINKS.sysDesign],
    problems: [
      { name: 'Trapping Rain Water', difficulty: 'Hard', url: 'https://leetcode.com/problems/trapping-rain-water/' },
      { name: 'Word Break II', difficulty: 'Hard', url: 'https://leetcode.com/problems/word-break-ii/' },
      { name: 'Alien Dictionary', difficulty: 'Hard', url: 'https://leetcode.com/problems/alien-dictionary/' },
      { name: 'Find Duplicate Subtrees', difficulty: 'Medium', url: 'https://leetcode.com/problems/find-duplicate-subtrees/' },
      { name: 'Minimum Cost to Hire K Workers', difficulty: 'Hard', url: 'https://leetcode.com/problems/minimum-cost-to-hire-k-workers/' },
    ],
  },
  {
    week: 25, month: 6,
    title: 'Google-Tagged Sprint & Capstone Deployment',
    dsaTopics: ['Graph + DP Hybrids', 'String Parsing & Stacks', 'Clean Production Java'],
    aiTopic: 'Capstone Deployment: Docker Compose + Vercel/Cloud Demo',
    commGoal: 'Mock Interview Debrief: Peer Feedback & Crisp Framing',
    links: [COMMON_DSA_LINKS.striver, COMMON_AI_LINKS.springAi, COMMON_AI_LINKS.reactTs],
    problems: [
      { name: 'Basic Calculator II', difficulty: 'Medium', url: 'https://leetcode.com/problems/basic-calculator-ii/' },
      { name: 'Decode String', difficulty: 'Medium', url: 'https://leetcode.com/problems/decode-string/' },
      { name: 'Shortest Path in a Grid with Obstacles Elimination', difficulty: 'Hard', url: 'https://leetcode.com/problems/shortest-path-in-a-grid-with-obstacles-elimination/' },
      { name: 'Range Module', difficulty: 'Hard', url: 'https://leetcode.com/problems/range-module/' },
      { name: 'The Skyline Problem', difficulty: 'Hard', url: 'https://leetcode.com/problems/the-skyline-problem/' },
    ],
  },
  {
    week: 26, month: 6,
    title: 'Final Calibration, Mocks & 181-Day Capstone Showcase',
    dsaTopics: ['Light Speed-Drills', 'Confidence & Pattern Recognition', 'Final Mistake Review'],
    aiTopic: 'Capstone Showcase: Live Demo of AI Docs & PR Assistant',
    commGoal: 'Final Googleyness & Executive Presence Calibration',
    links: [COMMON_DSA_LINKS.neetcode, COMMON_COMM_LINKS.starGuide, COMMON_DSA_LINKS.sysDesign],
    problems: [
      { name: 'Merge Sorted Array', difficulty: 'Easy', url: 'https://leetcode.com/problems/merge-sorted-array/' },
      { name: 'Valid Parenthesis String', difficulty: 'Medium', url: 'https://leetcode.com/problems/valid-parenthesis-string/' },
      { name: 'Longest Valid Parentheses', difficulty: 'Hard', url: 'https://leetcode.com/problems/longest-valid-parentheses/' },
      { name: 'Sliding Window Maximum', difficulty: 'Hard', url: 'https://leetcode.com/problems/sliding-window-maximum/' },
      { name: 'Text Justification', difficulty: 'Hard', url: 'https://leetcode.com/problems/text-justification/' },
    ],
  },
];

export const SEED_MODULES: CurriculumModule[] = WEEK_BLUEPRINTS.map((bp, idx) => {
  const defaultExtra: OpenSourceLink[] = [
    COMMON_DSA_LINKS.neetcodeYt,
    COMMON_DSA_LINKS.striverYt,
    COMMON_DSA_LINKS.w3Java,
    COMMON_DSA_LINKS.gfgDsa,
    COMMON_AI_LINKS.danVegaYt,
    COMMON_AI_LINKS.w3React,
  ];
  const mergedLinks = [...bp.links];
  for (const extra of defaultExtra) {
    if (!mergedLinks.some((l) => l.url === extra.url)) {
      mergedLinks.push(extra);
    }
  }
  return {
    id: `m${bp.month}-w${bp.week}`,
    month_num: bp.month,
    week_num: bp.week,
    title: bp.title,
    dsa_topics: bp.dsaTopics,
    ai_weekend_topic: bp.aiTopic,
    comm_goal: bp.commGoal,
    open_source_links: mergedLinks,
    coding_snippet: SNIPPETS[`m${bp.month}-w${bp.week}`] ?? null,
    sort_order: idx + 1,
  };
});

function buildAll181Days(): CurriculumDay[] {
  const days: CurriculumDay[] = [];
  const start = new Date(Date.UTC(2027, 0, 1)); // 2027-01-01
  const end = new Date(Date.UTC(2027, 5, 30)); // 2027-06-30
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Exact PDF Monthly AI & Comm goals
  const monthlyAiGoals: Record<number, string> = {
    1: 'LLM Basics & Java SDK Setup: Tokens, temperature, structured JSON outputs. Spring Boot + Spring AI / Google Gen AI Java SDK REST API.',
    2: 'Prompt Engineering & Chat Memory: Multi-turn conversation endpoints in Spring Boot + React (TypeScript) chat UI.',
    3: 'RAG & Embeddings: Text chunking & cosine similarity. Connect Spring AI to PGVector (PostgreSQL) or Chroma.',
    4: 'Document Q&A Pipeline: Ingest PDFs/Markdown into Spring AI VectorStore; build citations & source-chunk display in React.',
    5: 'React Streaming (SSE) & Function Calling: Stream tokens from Spring Boot Flux/SSE to React; implement Java @Tool callbacks.',
    6: 'AI Capstone & MCP: Finalize AI Codebase/Docs Assistant (React + Spring AI + PGVector); deploy & benchmark latency.',
  };

  let dayIdx = 0;
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    dayIdx += 1;
    const iso = d.toISOString().slice(0, 10);
    const weekday = weekdays[d.getUTCDay()];
    const weekNum = Math.min(26, Math.floor((dayIdx - 1) / 7) + 1);
    const bp = WEEK_BLUEPRINTS[weekNum - 1];
    const moduleId = `m${bp.month}-w${bp.week}`;
    const isSat = weekday === 'Sat';
    const isSun = weekday === 'Sun';

    const p1 = bp.problems[(dayIdx - 1) % bp.problems.length];
    const p2 = bp.problems[dayIdx % bp.problems.length];
    const aiGoal = monthlyAiGoals[bp.month] ?? bp.aiTopic;

    let morningTask = `7:30 AM: Java template (${bp.dsaTopics.join(', ')})`;
    let workCommTask = `Work: Standup/PR clarity (${bp.commGoal})`;
    let eveningTask = `8:30 PM: Solve '${p1.name}' & '${p2.name}' aloud (Clarify-Plan-Code-Test) + 1 revision`;
    let weekendAiTask: string | null = null;
    let primaryTrack = bp.title;

    if (isSat) {
      morningTask = `9:30 AM – 12:00 PM: 2 Timed DSA Mocks (Narrate aloud & record 1 session)`;
      workCommTask = `Post-mock review: Eliminate filler words & verify Big-O trade-offs`;
      eveningTask = `Review weekly DSA & AI progress`;
      weekendAiTask = `4:30 PM – 7:00 PM (AI+React): ${aiGoal}`;
      primaryTrack = `${bp.title} + Mock & AI/React`;
    } else if (isSun) {
      morningTask = `Sleep / Recovery`;
      workCommTask = `5:00 PM – 6:30 PM: DSA Mistake Log Revision + 15m STAR story vocal drill`;
      eveningTask = `Evening rest & prep for Monday`;
      weekendAiTask = `10:00 AM – 12:30 PM (AI+React): ${aiGoal}`;
      primaryTrack = `${bp.title} + AI/React Build`;
    }

    days.push({
      day_code: `D${dayIdx}`,
      calendar_date: iso,
      weekday,
      module_id: moduleId,
      primary_track: primaryTrack,
      morning_task: morningTask,
      work_comm_task: workCommTask,
      evening_task: eveningTask,
      weekend_ai_task: weekendAiTask,
      problems: isSun ? [p1] : [p1, p2],
    });
  }
  return days;
}

export const SEED_DAYS: CurriculumDay[] = buildAll181Days();

const uuid = (n: number) => `11111111-1111-4111-8111-${String(n).padStart(12, '0')}`;

export const SEED_MCQS: McqItem[] = [
  {
    id: uuid(1), module_id: 'm1-w1', week_num: 1, track: 'DSA',
    question: 'What is the average time complexity of HashMap.get(key) in Java 8+ when a bucket exceeds TREEIFY_THRESHOLD (8) and the table capacity is >= 64?',
    options: ['O(1) amortized, O(log n) worst-case per bucket', 'Always O(n) worst-case', 'O(log n) average, O(1) worst-case', 'O(1) strictly guaranteed'],
    answer_index: 0,
    explanation: 'Java 8+ converts linked-list buckets into balanced red-black trees when a bucket exceeds 8 entries (and capacity >= 64), improving worst-case bucket lookup from O(n) to O(log n).',
  },
  {
    id: uuid(2), module_id: 'm1-w1', week_num: 1, track: 'DSA',
    question: 'Why should you prefer ArrayDeque<Integer> over java.util.Stack<Integer> in Java interviews?',
    options: ['Stack is synchronized (thread-safe overhead) and extends Vector', 'ArrayDeque supports null elements', 'Stack has O(n) push time', 'ArrayDeque implements List'],
    answer_index: 0,
    explanation: 'java.util.Stack extends Vector and synchronizes every method, adding unnecessary lock overhead in single-threaded algorithm code. ArrayDeque is faster and does not allow nulls.',
  },
  {
    id: uuid(3), module_id: 'm1-w1', week_num: 1, track: 'AI_JAVA_REACT',
    question: 'In Spring AI, which class provides the fluent API for sending prompts, system instructions, advisors, and mapping responses to Java records?',
    options: ['ChatClient', 'RestTemplate', 'JdbcTemplate', 'VectorClient'],
    answer_index: 0,
    explanation: 'ChatClient is Spring AI’s primary fluent client for interacting with LLMs, supporting .prompt(), .system(), .user(), .advisors(), and .entity(...).',
  },
  {
    id: uuid(4), module_id: 'm1-w1', week_num: 1, track: 'COMM',
    question: 'In a daily engineering standup using Context -> Action -> Result, what should you avoid?',
    options: ['Listing raw ticket IDs without stating the user/system impact', 'Stating blockers clearly', 'Mentioning what you will finish today', 'Keeping it under 60 seconds'],
    answer_index: 0,
    explanation: 'Context -> Action -> Result focuses on why the work matters (Context), what you changed (Action), and the measurable outcome or blocker (Result).',
  },
  {
    id: uuid(5), module_id: 'm1-w2', week_num: 2, track: 'DSA',
    question: 'When solving "Subarray Sum Equals K" with negative numbers in the array, why does Sliding Window fail while Prefix Sum + HashMap works?',
    options: ['Negative numbers break monotonicity of the window sum', 'HashMap is faster than two pointers', 'Sliding Window only works on sorted strings', 'Prefix sums cannot handle zeros'],
    answer_index: 0,
    explanation: 'Sliding Window requires the window condition to be monotonic as pointers advance. Negative numbers mean expanding the window can decrease the sum.',
  },
  {
    id: uuid(6), module_id: 'm1-w2', week_num: 2, track: 'AI_JAVA_REACT',
    question: 'In Spring AI, what does calling .entity(MyRecord.class) on ChatClient.call() do under the hood?',
    options: ['Injects JSON schema formatting instructions and deserializes the LLM output into MyRecord', 'Saves the prompt to a SQL database', 'Streams tokens over WebSocket', 'Compresses the prompt tokens'],
    answer_index: 0,
    explanation: 'BeanOutputConverter generates a JSON schema from the Java record/class, appends format instructions to the prompt, and parses the JSON response.',
  },
  {
    id: uuid(7), module_id: 'm1-w3', week_num: 3, track: 'DSA',
    question: 'In a monotonic decreasing stack for "Daily Temperatures", what is the amortized time complexity?',
    options: ['O(n) because each index is pushed and popped at most once', 'O(n log n)', 'O(n^2) because of the inner while loop', 'O(1)'],
    answer_index: 0,
    explanation: 'Even though there is a while loop inside the for loop, each element is pushed once and popped at most once across the entire run, yielding O(n) total.',
  },
  {
    id: uuid(8), module_id: 'm1-w3', week_num: 3, track: 'AI_JAVA_REACT',
    question: 'In React TypeScript, why is typing event handlers with React.ChangeEvent<HTMLInputElement> preferred over `any`?',
    options: ['It gives compile-time safety on e.target.value and prevents runtime typos', 'It makes the bundle 10x smaller', 'It automatically debounces input', 'TypeScript requires it for JSX'],
    answer_index: 0,
    explanation: 'Explicit DOM event types ensure e.target is typed as HTMLInputElement so properties like value and checked are verified at compile time.',
  },
  {
    id: uuid(9), module_id: 'm1-w4', week_num: 4, track: 'DSA',
    question: 'Why do we write `int mid = lo + (hi - lo) / 2;` instead of `(lo + hi) / 2` in Java?',
    options: ['To prevent signed 32-bit integer overflow when lo + hi > Integer.MAX_VALUE', 'Because Java does not support operator precedence', 'To round up instead of down', 'To avoid floating point conversion'],
    answer_index: 0,
    explanation: 'If lo and hi are large positive ints, lo + hi can overflow into negative numbers, causing ArrayIndexOutOfBoundsException.',
  },
  {
    id: uuid(10), module_id: 'm1-w4', week_num: 4, track: 'COMM',
    question: 'During the 4-minute Clarify phase of a Google coding interview, which question is MOST valuable?',
    options: ['Asking about input size bounds, duplicates, negative values, and mutability', 'Asking which IDE theme the interviewer prefers', 'Immediately writing helper classes', 'Asking for the optimal Big-O'],
    answer_index: 0,
    explanation: 'Clarifying constraints (N size, negative numbers, duplicates, sortedness) directly determines whether O(N^2), O(N log N), or O(N) is required.',
  },
  {
    id: uuid(11), module_id: 'm1-w5', week_num: 5, track: 'DSA',
    question: 'Which two data structures combine to implement an O(1) get() and O(1) put() LRU Cache?',
    options: ['HashMap<Key, Node> + Doubly Linked List', 'TreeMap + ArrayList', 'HashSet + Singly Linked List', 'PriorityQueue + HashMap'],
    answer_index: 0,
    explanation: 'HashMap gives O(1) lookup by key, while a Doubly Linked List gives O(1) node removal and move-to-front given the Node reference.',
  },
  {
    id: uuid(12), module_id: 'm2-w6', week_num: 6, track: 'DSA',
    question: 'In Lowest Common Ancestor (LCA) of a general Binary Tree, what does it mean when both left and right recursive calls return non-null?',
    options: ['p and q lie in different subtrees, so the current root is their LCA', 'The tree is invalid', 'Both p and q are null', 'We must continue searching upward'],
    answer_index: 0,
    explanation: 'If left != null and right != null, one target was found in the left subtree and the other in the right subtree, making the current node the split point.',
  },
  {
    id: uuid(13), module_id: 'm2-w7', week_num: 7, track: 'DSA',
    question: 'In "Binary Tree Maximum Path Sum", what value must the recursive helper return to its parent?',
    options: ['The max single-branch gain (node.val + max(leftGain, rightGain))', 'The global max including both left and right branches', 'The sum of all nodes in the subtree', 'Zero if the node is a leaf'],
    answer_index: 0,
    explanation: 'A path cannot fork at a node and also continue up to its parent. The global max can use left + node + right, but the return value to the parent can only pick one branch.',
  },
  {
    id: uuid(14), module_id: 'm2-w7', week_num: 7, track: 'AI_JAVA_REACT',
    question: 'In Spring AI, what is the role of MessageChatMemoryAdvisor?',
    options: ['Automatically loads prior conversation messages into the prompt and saves new turns', 'Encrypts API keys in memory', 'Renders React components', 'Converts PDFs to PNGs'],
    answer_index: 0,
    explanation: 'Advisors intercept ChatClient requests/responses. MessageChatMemoryAdvisor manages multi-turn context keyed by conversationId.',
  },
  {
    id: uuid(15), module_id: 'm2-w8', week_num: 8, track: 'DSA',
    question: 'What is the time complexity of searching for a word of length L in a Trie?',
    options: ['O(L)', 'O(N log N) where N is number of words', 'O(N * L)', 'O(26^L)'],
    answer_index: 0,
    explanation: 'Trie lookup follows at most L character edges from the root, independent of how many total words are stored.',
  },
  {
    id: uuid(16), module_id: 'm2-w8', week_num: 8, track: 'COMM',
    question: 'In a Googleyness STAR story about disagreement, what distinguishes a strong "Action" section?',
    options: ['Listening to the other view, proposing objective criteria/data, and aligning on a shared goal', 'Proving the teammate wrong in front of leadership', 'Quietly ignoring the feedback', 'Escalating immediately without discussion'],
    answer_index: 0,
    explanation: 'Google evaluates psychological safety, data-driven alignment, and humility in resolving technical disagreements.',
  },
  {
    id: uuid(17), module_id: 'm3-w9', week_num: 9, track: 'DSA',
    question: 'What is the time complexity of finding the K-th largest element in an unsorted array of N items using a min-heap of size K?',
    options: ['O(N log K)', 'O(N log N)', 'O(K log N)', 'O(N^2)'],
    answer_index: 0,
    explanation: 'Each of the N elements is offered/polled from a heap bounded to size K, costing O(log K) per element.',
  },
  {
    id: uuid(18), module_id: 'm3-w10', week_num: 10, track: 'DSA',
    question: 'In "Find Median from Data Stream", how are the two heaps structured?',
    options: ['A max-heap for the smaller half and a min-heap for the larger half', 'Two min-heaps of equal size', 'A min-heap for the smaller half and max-heap for the larger half', 'A single TreeSet'],
    answer_index: 0,
    explanation: 'Keeping the largest of the small half at the top of a max-heap and the smallest of the large half at the top of a min-heap gives O(1) median access.',
  },
  {
    id: uuid(19), module_id: 'm3-w10', week_num: 10, track: 'AI_JAVA_REACT',
    question: 'Why does PGVector use an HNSW (Hierarchical Navigable Small World) index?',
    options: ['To perform fast approximate nearest-neighbor vector search in sub-linear time', 'To enforce foreign key constraints', 'To store JSONB blobs faster', 'To replace SQL JOINs'],
    answer_index: 0,
    explanation: 'Exact cosine similarity across millions of embeddings is O(N). HNSW builds a multi-layer proximity graph for fast approximate nearest-neighbor recall.',
  },
  {
    id: uuid(20), module_id: 'm3-w11', week_num: 11, track: 'DSA',
    question: 'In backtracking for "Subsets II" (input may contain duplicates), how do we avoid generating duplicate subsets?',
    options: ['Sort the array first, then skip nums[i] if i > start && nums[i] == nums[i - 1]', 'Use a HashMap of indices', 'Skip every odd index', 'Reverse the array'],
    answer_index: 0,
    explanation: 'Sorting groups duplicates together, and `i > start && nums[i] == nums[i-1]` skips choosing the same value at the same recursion depth.',
  },
  {
    id: uuid(21), module_id: 'm3-w12', week_num: 12, track: 'DSA',
    question: 'When merging overlapping intervals, what is the required first step?',
    options: ['Sort intervals by start time ascending', 'Sort intervals by length descending', 'Insert into a min-heap by end time only', 'Reverse the array'],
    answer_index: 0,
    explanation: 'Sorting by start time guarantees that any interval overlapping with the current merged interval will appear consecutively.',
  },
  {
    id: uuid(22), module_id: 'm3-w12', week_num: 12, track: 'AI_JAVA_REACT',
    question: 'What does Spring AI’s QuestionAnswerAdvisor do in a RAG pipeline?',
    options: ['Queries the VectorStore with the user prompt and injects retrieved documents as context', 'Fine-tunes the LLM weights', 'Generates React TypeScript interfaces', 'Validates JWT tokens'],
    answer_index: 0,
    explanation: 'QuestionAnswerAdvisor automates the retrieve-and-augment step by running similaritySearch on the VectorStore and appending context to the prompt.',
  },
  {
    id: uuid(23), module_id: 'm4-w13', week_num: 13, track: 'DSA',
    question: 'In "Rotting Oranges", why do we use Multi-Source BFS instead of running BFS from each rotten orange one by one?',
    options: ['All initially rotten oranges spread simultaneously level-by-level in O(R*C)', 'DFS is impossible on grids', 'Multi-source BFS uses O(1) space', 'Single-source BFS cannot visit diagonal cells'],
    answer_index: 0,
    explanation: 'Enqueueing all initially rotten oranges at distance 0 simulates simultaneous minute-by-minute spreading in a single O(R*C) pass.',
  },
  {
    id: uuid(24), module_id: 'm4-w14', week_num: 14, track: 'DSA',
    question: 'In Kahn’s Algorithm for Topological Sort, how do you detect that a directed graph contains a cycle?',
    options: ['The number of processed nodes is less than total nodes N', 'A node has out-degree 0', 'The queue becomes non-empty', 'In-degree becomes negative'],
    answer_index: 0,
    explanation: 'Nodes inside or downstream of a cycle never reach in-degree 0, so they are never enqueued and processedCount < N.',
  },
  {
    id: uuid(25), module_id: 'm4-w15', week_num: 15, track: 'DSA',
    question: 'What is the amortized time complexity per operation of Union-Find with both Path Compression and Union by Rank?',
    options: ['O(alpha(N)) — inverse Ackermann, effectively constant <= 5', 'O(log N)', 'O(N)', 'O(sqrt(N))'],
    answer_index: 0,
    explanation: 'Combining path compression and union by rank yields O(alpha(N)) amortized time per find/union.',
  },
  {
    id: uuid(26), module_id: 'm4-w15', week_num: 15, track: 'AI_JAVA_REACT',
    question: 'Why should a RAG application return source document IDs/chunks alongside the LLM answer?',
    options: ['To allow users to verify claims and mitigate hallucination risk', 'To increase token usage', 'To bypass CORS', 'To avoid using a database'],
    answer_index: 0,
    explanation: 'Citations anchor generated claims to retrieved evidence, making hallucinations easy to spot and audit.',
  },
  {
    id: uuid(27), module_id: 'm4-w16', week_num: 16, track: 'DSA',
    question: 'Why does standard Dijkstra’s algorithm fail if a graph contains negative edge weights?',
    options: ['A popped node’s finalized distance could later be shortened via a negative edge', 'PriorityQueue throws an exception on negative ints', 'Adjacency lists cannot store negative weights', 'It only works on trees'],
    answer_index: 0,
    explanation: 'Dijkstra relies on the greedy invariant that path costs only increase as edges are added; negative weights violate this.',
  },
  {
    id: uuid(28), module_id: 'm5-w17', week_num: 17, track: 'DSA',
    question: 'In "House Robber", what is the recurrence relation for dp[i]?',
    options: ['max(dp[i - 1], dp[i - 2] + nums[i])', 'dp[i - 1] + nums[i]', 'min(dp[i - 1], dp[i - 2])', 'dp[i - 2] * nums[i]'],
    answer_index: 0,
    explanation: 'At house i, you either skip it (dp[i-1]) or rob it and add the best from i-2 (dp[i-2] + nums[i]).',
  },
  {
    id: uuid(29), module_id: 'm5-w18', week_num: 18, track: 'DSA',
    question: 'What is the optimal time complexity for Longest Increasing Subsequence (LIS) using Patience Sorting + Binary Search?',
    options: ['O(N log N)', 'O(N^2)', 'O(N)', 'O(2^N)'],
    answer_index: 0,
    explanation: 'Maintaining a `tails` array and binary-searching the insertion index for each of N elements achieves O(N log N).',
  },
  {
    id: uuid(30), module_id: 'm5-w18', week_num: 18, track: 'AI_JAVA_REACT',
    question: 'In Spring AI, how do you expose a Java method so an LLM can invoke it during a conversation?',
    options: ['Annotate the method with @Tool and register it via .tools(...) on ChatClient', 'Expose it as a public static main method', 'Put it in application.properties', 'Use @Scheduled'],
    answer_index: 0,
    explanation: 'Spring AI’s @Tool annotation generates the JSON function schema and handles tool-call dispatch and response injection.',
  },
  {
    id: uuid(31), module_id: 'm5-w19', week_num: 19, track: 'DSA',
    question: 'In 1D space-optimized 0/1 Knapsack, why must the inner capacity loop iterate backwards (target down to num)?',
    options: ['So each item is considered at most once rather than multiple times', 'To avoid index 0', 'Because Java arrays are 1-indexed', 'To make it O(1) time'],
    answer_index: 0,
    explanation: 'Iterating backwards ensures dp[s - num] still holds the state from the previous item row, preventing unbounded reuse.',
  },
  {
    id: uuid(32), module_id: 'm5-w20', week_num: 20, track: 'DSA',
    question: 'In "Edit Distance" (Levenshtein), if word1[i-1] == word2[j-1], what is dp[i][j]?',
    options: ['dp[i - 1][j - 1] (no operation needed)', '1 + dp[i - 1][j - 1]', '0', 'dp[i - 1][j] + dp[i][j - 1]'],
    answer_index: 0,
    explanation: 'Matching characters require zero edits, so the cost equals the edit distance of prefixes [0..i-1) and [0..j-1).',
  },
  {
    id: uuid(33), module_id: 'm5-w21', week_num: 21, track: 'AI_JAVA_REACT',
    question: 'Why do AI chat apps often use `fetch()` + `ReadableStream` instead of browser `EventSource` for SSE streaming?',
    options: ['EventSource only supports GET requests and cannot send a POST JSON body or custom auth headers easily', 'EventSource is deprecated in Chrome', 'fetch() automatically parses Markdown', 'ReadableStream works without HTTP'],
    answer_index: 0,
    explanation: 'LLM prompts and conversation payloads belong in a POST body with Authorization headers, which native EventSource does not support.',
  },
  {
    id: uuid(34), module_id: 'm6-w22', week_num: 22, track: 'DSA',
    question: 'In "Snapshot Array", how do you achieve O(log S) get(index, snap_id) without copying the entire array on every snap()?',
    options: ['Store a list of (snap_id, value) pairs per index and binary search by snap_id', 'Serialize the array to JSON on every snap', 'Use a 2D matrix of size N * S', 'Store only the latest value'],
    answer_index: 0,
    explanation: 'Recording only modified (snap_id, val) pairs per index keeps memory proportional to updates and supports binary search on snap_id.',
  },
  {
    id: uuid(35), module_id: 'm6-w23', week_num: 23, track: 'DSA',
    question: 'In "Insert Delete GetRandom O(1)", how is O(1) removal from an ArrayList achieved?',
    options: ['Swap the target element with the last element, update its index in the HashMap, and pop the last element', 'Call list.remove(index) directly', 'Mark it as null and compact later', 'Use a LinkedList'],
    answer_index: 0,
    explanation: 'Swapping with the tail element avoids O(N) shifting in ArrayList while keeping index-based O(1) random selection.',
  },
  {
    id: uuid(36), module_id: 'm6-w24', week_num: 24, track: 'COMM',
    question: 'During the 42-minute interview timer (Clarify 4m -> Plan 6m -> Code 25m -> Test 7m), what is the #1 mistake candidates make?',
    options: ['Jumping into coding before agreeing on the algorithm and complexity in Plan', 'Testing with an empty array', 'Using descriptive variable names', 'Asking about edge cases'],
    answer_index: 0,
    explanation: 'Coding before the interviewer agrees on the Plan wastes precious minutes if the approach has a flaw or suboptimal complexity.',
  },
  {
    id: uuid(37), module_id: 'm6-w25', week_num: 25, track: 'AI_JAVA_REACT',
    question: 'In a production Spring AI + React SSE assistant, what should happen on component unmount or when a user submits a new prompt mid-stream?',
    options: ['Call AbortController.abort() to cancel the in-flight fetch stream and prevent stale state updates', 'Reload the entire page', 'Ignore the old stream and append both', 'Disable the input forever'],
    answer_index: 0,
    explanation: 'Aborting the previous ReadableStream via AbortController prevents race conditions and frees server/network resources.',
  },
  {
    id: uuid(38), module_id: 'm6-w26', week_num: 26, track: 'DSA',
    question: 'What data structure gives O(N) time complexity for "Sliding Window Maximum"?',
    options: ['Monotonic decreasing Deque storing array indices', 'PriorityQueue min-heap', 'Two-pointer prefix sum', 'Binary Search Tree'],
    answer_index: 0,
    explanation: 'A monotonic decreasing deque evicts out-of-window indices from the front and smaller elements from the back in O(1) amortized per element.',
  },
];
