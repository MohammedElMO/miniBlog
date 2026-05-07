package org.example.miniblog.config;

import lombok.RequiredArgsConstructor;
import org.example.miniblog.model.*;
import org.example.miniblog.model.posts_types.Article;
import org.example.miniblog.model.posts_types.VideoPost;
import org.example.miniblog.respository.*;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final TagRepository tagRepository;
    private final ProfileRepository profileRepository;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final ReactionRepository reactionRepository;
    private final JdbcTemplate jdbc;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        jdbc.execute("SET FOREIGN_KEY_CHECKS = 0");
        jdbc.execute("TRUNCATE TABLE reaction");
        jdbc.execute("TRUNCATE TABLE comments");
        jdbc.execute("TRUNCATE TABLE post_tags");
        jdbc.execute("TRUNCATE TABLE posts");
        jdbc.execute("TRUNCATE TABLE user_tags");
        jdbc.execute("TRUNCATE TABLE profile");
        jdbc.execute("TRUNCATE TABLE users");
        jdbc.execute("TRUNCATE TABLE tag");
        jdbc.execute("SET FOREIGN_KEY_CHECKS = 1");

        Tag java = tag("Java");
        Tag spring = tag("Spring Boot");
        Tag react = tag("React");
        Tag typescript = tag("TypeScript");
        Tag css = tag("CSS");
        Tag architecture = tag("Architecture");
        Tag devops = tag("DevOps");
        Tag tutorial = tag("Tutorial");
        Tag openSource = tag("Open Source");
        Tag career = tag("Career");

        User alex = user("alex_writes", "alex@blog.com", "pass123");
        User jane = user("code_jane", "jane@blog.com", "pass123");
        User marcos = user("dev_marcos", "marcos@blog.com", "pass123");
        User sara = user("ui_sara", "sara@blog.com", "pass123");

        profile(alex, "Tech writer and Java enthusiast. I write about Spring Boot, microservices, and API design. 5 years of backend experience.", "https://i.pravatar.cc/150?u=alex_writes");
        profile(jane, "Backend developer passionate about clean code and testing. TypeScript and React by night, Java by day.", "https://i.pravatar.cc/150?u=code_jane");
        profile(marcos, "Full-stack developer. I love Docker, Kubernetes, and building scalable systems. Open source contributor.", "https://i.pravatar.cc/150?u=dev_marcos");
        profile(sara, "UI/UX engineer who codes. CSS nerd and design system advocate. React component architect.", "https://i.pravatar.cc/150?u=ui_sara");

        Post p1 = article(alex, "Building REST APIs with Spring Boot",
                "Spring Boot makes it incredibly easy to build production-ready REST APIs in minutes. In this guide, I'll walk you through the key concepts and best practices.\n\n" +
                "Start with the right project structure. Use a layered architecture: Controller → Service → Repository. Each layer has a clear responsibility, making your code easier to test and maintain.\n\n" +
                "Controllers handle HTTP requests and responses. Keep them thin — no business logic here. Services contain your business logic. Repositories handle database access through Spring Data JPA.\n\n" +
                "For request validation, use @Valid with Jakarta Validation annotations like @NotBlank, @Email, and @Size. This gives you clean validation without boilerplate.\n\n" +
                "Error handling is crucial. Create a @ControllerAdvice class to handle exceptions globally and return consistent error responses. Your API consumers will thank you.\n\n" +
                "Always return proper HTTP status codes: 200 for success, 201 for created, 400 for bad requests, 401 for unauthorized, 404 for not found. Don't return 200 for everything!",
                List.of(java, spring, tutorial));

        Post p2 = article(jane, "React Hooks Deep Dive",
                "React Hooks changed everything when they landed in React 16.8. After years of class components, we finally had a way to use state and lifecycle features in functional components.\n\n" +
                "useState is your bread and butter. It's simple: give it an initial value, get back the state and a setter. But the real power comes from how you compose multiple state values.\n\n" +
                "useEffect handles side effects — data fetching, subscriptions, DOM mutations. The dependency array is key: empty array runs once on mount, specific values run when those values change.\n\n" +
                "useCallback and useMemo are for performance optimization. Don't reach for them by default — React is fast. Only add them when you've measured a real performance problem.\n\n" +
                "Custom hooks are where things get exciting. Extract repeated logic into a useXxx function and suddenly your components become much cleaner. Think useFetch, useDebounce, useLocalStorage.\n\n" +
                "The rule: only call hooks at the top level of your component. No conditionals, no loops. The ESLint plugin enforces this automatically.",
                List.of(react, typescript, tutorial));

        Post p3 = article(sara, "CSS Grid vs Flexbox: When to Use Which",
                "Both CSS Grid and Flexbox are powerful layout tools, but they excel in different scenarios. Understanding when to use each is a core skill for any frontend developer.\n\n" +
                "Flexbox is one-dimensional — it works along a single axis (row or column). It's perfect for aligning items in a navbar, centering content, or distributing space between items in a single row.\n\n" +
                "Grid is two-dimensional — rows AND columns simultaneously. Use it for page-level layouts, card grids, and any time you need to align elements across both axes.\n\n" +
                "A good rule: if you're thinking in rows OR columns, use Flexbox. If you're thinking in both, use Grid.\n\n" +
                "In practice, you'll often combine them. Use Grid for the overall page structure, Flexbox inside individual components.\n\n" +
                "New CSS features like gap work in both, place-items centers anything in Grid, and flex-wrap is still one of my favorite tricks for responsive layouts without media queries.",
                List.of(css, tutorial));

        Post p4 = article(marcos, "Microservices: Patterns That Actually Work",
                "After building monoliths that became unmaintainable and microservices that became a distributed monolith, here's what I've learned about patterns that actually work.\n\n" +
                "Start with the right service boundaries. Domain-Driven Design's bounded contexts are your guide. Each service should own a clear slice of business capability with its own data store.\n\n" +
                "The API Gateway pattern is essential. A single entry point for clients that handles routing, authentication, rate limiting, and aggregation. Spring Cloud Gateway makes this manageable.\n\n" +
                "Service discovery with Consul or Eureka lets services find each other dynamically. Combine with circuit breakers (Resilience4j) to prevent cascading failures.\n\n" +
                "Event sourcing and CQRS work well at scale but add significant complexity. Only reach for them when your read/write patterns genuinely diverge or you need an audit trail.\n\n" +
                "The hardest part? Distributed transactions. Use the Saga pattern — orchestrate a series of local transactions across services, with compensating actions for rollbacks.",
                List.of(architecture, devops));

        Post p5 = article(jane, "TypeScript Patterns I Use Every Day",
                "After two years of TypeScript in production, here are the patterns I reach for constantly.\n\n" +
                "Discriminated unions are fantastic for modeling state. Instead of multiple boolean flags, use a union type: { status: 'loading' } | { status: 'error', message: string } | { status: 'success', data: User }. TypeScript narrows types perfectly in switch/if blocks.\n\n" +
                "The satisfies operator (TypeScript 4.9) is underused. It validates an object against a type while preserving the more specific literal types. Perfect for config objects.\n\n" +
                "Template literal types let you compute string union types dynamically. Combine with Capitalize to build type-safe event name patterns.\n\n" +
                "as const assertions turn mutable arrays into readonly tuples and string literals into their exact type. Essential for creating type-safe lookup maps.\n\n" +
                "Generics with constraints let you write flexible code that still has type safety. Avoid any at all costs — use unknown and narrow it with type guards.",
                List.of(typescript, tutorial));

        Post p6 = videoPost(marcos, "Docker & Kubernetes in 20 Minutes",
                "A fast-paced introduction to containerization with Docker and orchestration with Kubernetes. We'll go from zero to deploying a Spring Boot app in a Kubernetes cluster.\n\n" +
                "Topics covered:\n- Writing Dockerfiles for Java apps\n- Docker Compose for local development\n- Kubernetes concepts: Pods, Deployments, Services\n- Rolling updates and health checks",
                "https://www.youtube.com/embed/pg19Z8LL06w",
                List.of(devops, tutorial));

        Post p7 = article(alex, "Designing APIs That Developers Love",
                "A great API is one that developers can use intuitively without reading the documentation. Here's how to get there.\n\n" +
                "Be consistent above all else. Use the same naming conventions, the same patterns for pagination, the same error format. Inconsistency is the source of most developer frustration.\n\n" +
                "Noun-based URLs, not verbs. /users/123/posts not /getUserPosts?userId=123. HTTP methods (GET, POST, PUT, DELETE) are your verbs.\n\n" +
                "Return meaningful error messages with field-level details. A 400 response that tells you exactly which field failed and why is infinitely more useful than a generic error string.\n\n" +
                "Version your API from day one. /api/v1/ in the URL is the simplest approach. Your future self will be grateful.\n\n" +
                "Document everything with OpenAPI/Swagger. Springdoc generates interactive docs from your code with minimal configuration. There's no excuse not to have them.",
                List.of(architecture, java));

        Post p8 = article(sara, "Your First Open Source Contribution",
                "Making your first open source contribution feels daunting, but it doesn't have to be. Here's a practical guide to get your first PR merged.\n\n" +
                "Start small. Fix a typo in documentation, improve an error message, add a missing test. These contributions are genuinely valuable and help you learn the workflow.\n\n" +
                "Read CONTRIBUTING.md before touching any code. Every project has its own process — branch naming, commit message format, required tests. Following these shows respect for the maintainers' time.\n\n" +
                "Fork → branch → small focused change → tests → PR. Keep each PR focused on one thing. Maintainers are volunteers; a focused PR with clear motivation gets merged much faster.\n\n" +
                "Write a good PR description. Explain WHAT changed and WHY. Link to the issue. Add screenshots for UI changes.\n\n" +
                "Rejection is normal and not personal. Maintainers may have context you don't. Ask for feedback, learn, improve, resubmit.",
                List.of(openSource, career));

        Post p9 = videoPost(jane, "Spring Security 6: From Zero to Secure",
                "Spring Security can feel overwhelming at first, but once you understand the core concepts, it clicks. This video breaks it down step by step.\n\n" +
                "We cover:\n- SecurityFilterChain configuration\n- Method-level security with @PreAuthorize\n- JWT authentication from scratch\n- OAuth2 integration",
                "https://www.youtube.com/embed/us0VjFiHogo",
                List.of(java, spring));

        Post p10 = article(alex, "The Frontend in 2025: What Actually Matters",
                "After the hype cycles, what frontend skills and tools genuinely matter?\n\n" +
                "TypeScript is no longer optional. Every serious project uses it. If you're still writing plain JavaScript for production apps, you're leaving real value on the table.\n\n" +
                "React remains dominant, but the landscape has matured. Next.js is the default choice for new projects. Server components change how we think about data fetching.\n\n" +
                "CSS has evolved dramatically. Container queries, cascade layers, the :has() selector — modern CSS is incredibly powerful. Tailwind CSS remains popular for utility-first styling.\n\n" +
                "State management has simplified. React Query for server state, Zustand or Context for client state. Redux is overkill for most apps.\n\n" +
                "Build tools: Vite has won for most use cases. Fast, flexible, excellent developer experience.",
                List.of(react, typescript, css));

        comment(jane, p1, "Excellent breakdown! The part about thin controllers vs fat services is something I emphasize in every code review.");
        comment(marcos, p1, "Would love a follow-up on error handling strategies. Global exception handlers are great but there's more to cover.");
        comment(sara, p1, "As someone coming from a frontend background, this is exactly the Spring Boot REST intro I needed. Bookmarked!");

        comment(alex, p2, "Custom hooks section is gold. I've refactored so much code by extracting useFetch and useDebounce into shared hooks.");
        comment(sara, p2, "The dependency array rules finally clicked for me after reading this. Great explanation!");
        comment(marcos, p2, "One thing I'd add: useReducer for complex state that has multiple sub-values that change together.");

        comment(alex, p3, "The 'one axis vs two axes' mental model is so clean. Using it to explain Grid/Flexbox to juniors now.");
        comment(jane, p3, "The combination of Grid for layout + Flex inside components is how I structure everything now.");

        comment(alex, p4, "The saga pattern section is particularly valuable. So many teams jump to microservices without understanding distributed transactions.");
        comment(jane, p4, "Started a project with microservices from day one and immediately regretted it. Monolith first, extract when needed.");

        comment(marcos, p5, "Discriminated unions changed how I model state. No more isLoading, isError, data boolean soup.");
        comment(sara, p5, "The satisfies operator tip is new to me. Trying this in our config objects immediately.");

        comment(alex, p6, "Finally a Docker/K8s tutorial that doesn't assume you've been doing this for 10 years. Great pacing.");
        comment(sara, p6, "Watched it twice. The health checks and rolling updates section especially.");

        comment(jane, p7, "The 'nouns not verbs in URLs' principle sounds obvious but I've seen so many /getUserById endpoints in the wild.");
        comment(sara, p7, "Meaningful error messages are so often overlooked. Adding field-level details to error responses today.");

        comment(jane, p8, "Fixed a typo in the React docs as my first contribution. Three months later I'm a regular contributor. Small steps matter!");
        comment(marcos, p8, "The CONTRIBUTING.md tip is underrated. Spent an hour on a failing CI before I found the linting config there.");

        comment(marcos, p9, "Spring Security 6 breaking changes from 5 caught us off guard. Good that you're covering the new API.");
        comment(alex, p9, "The SecurityFilterChain approach is so much cleaner than the old WebSecurityConfigurerAdapter.");

        comment(jane, p10, "The state management section is spot on. We replaced Redux with Zustand + React Query last quarter. DX improved massively.");
        comment(sara, p10, "Container queries are genuinely exciting. Component-based responsive design without media queries changes everything.");
        comment(marcos, p10, "Vite adoption has been incredibly fast. Can't imagine going back to webpack for a new project.");

        react(alex, p2, ReactionType.LIKE);
        react(alex, p3, ReactionType.LOVE);
        react(alex, p4, ReactionType.LIKE);
        react(alex, p5, ReactionType.LIKE);
        react(alex, p6, ReactionType.LOVE);
        react(alex, p10, ReactionType.LIKE);

        react(jane, p1, ReactionType.LIKE);
        react(jane, p3, ReactionType.LOVE);
        react(jane, p4, ReactionType.LIKE);
        react(jane, p7, ReactionType.LIKE);
        react(jane, p8, ReactionType.LOVE);

        react(marcos, p1, ReactionType.LIKE);
        react(marcos, p2, ReactionType.LOVE);
        react(marcos, p5, ReactionType.LOVE);
        react(marcos, p7, ReactionType.LIKE);
        react(marcos, p10, ReactionType.LOVE);

        react(sara, p1, ReactionType.LIKE);
        react(sara, p2, ReactionType.LOVE);
        react(sara, p4, ReactionType.LOVE);
        react(sara, p6, ReactionType.LOVE);
        react(sara, p9, ReactionType.LIKE);
    }

    private User user(String username, String email, String password) {
        User u = new User();
        u.setUsername(username);
        u.setEmail(email);
        u.setPassword(password);
        return userRepository.save(u);
    }

    private Tag tag(String name) {
        Tag t = new Tag();
        t.setName(name);
        return tagRepository.save(t);
    }

    private void profile(User user, String bio, String avatar) {
        Profile p = new Profile();
        p.setUser(user);
        p.setBio(bio);
        p.setAvatar(avatar);
        profileRepository.save(p);
    }

    private Post article(User author, String title, String content, List<Tag> tags) {
        Article a = new Article();
        a.setTitle(title);
        a.setContent(content);
        a.setAuthor(author);
        a.getTags().addAll(tags);
        return postRepository.save(a);
    }

    private Post videoPost(User author, String title, String content, String url, List<Tag> tags) {
        VideoPost vp = new VideoPost();
        vp.setTitle(title);
        vp.setContent(content);
        vp.setUrl(url);
        vp.setAuthor(author);
        vp.getTags().addAll(tags);
        return postRepository.save(vp);
    }

    private void comment(User author, Post post, String content) {
        Comment c = new Comment();
        c.setAuthor(author);
        c.setPost(post);
        c.setContent(content);
        commentRepository.save(c);
    }

    private void react(User user, Post post, ReactionType type) {
        Reaction r = new Reaction();
        r.setId(new ReactionId(user.getId(), post.getId()));
        r.setUser(user);
        r.setPost(post);
        r.setType(type);
        r.setDate(LocalDateTime.now());
        reactionRepository.save(r);
    }
}
