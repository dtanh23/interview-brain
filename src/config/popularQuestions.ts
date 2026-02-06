// Popular interview questions configuration
// These are the most commonly asked questions in technical interviews
// Based on analysis of each topic file

export interface PopularQuestion {
    topic: string;          // Topic name (matches source file without .md)
    questionNumbers: number[]; // Question numbers that are popular
}

// Java Basics & Program Flow - 14 questions
// Popular: Platform independence, JVM, JDK/JRE/JVM differences, main method
const javaBasicsPopular = [1, 2, 4, 7, 13];

// Java OOP - 45 questions  
// Popular: OOP concepts, 4 pillars, class/object, constructor, inheritance, polymorphism, abstract vs interface
const javaOOPPopular = [1, 3, 4, 11, 13, 18, 19, 23, 24, 25, 32, 33, 34, 35, 36, 39, 40, 41, 42, 45];

// Java Core Concepts - 48 questions
// Popular: Variables, String Pool, String immutability, String comparison, Wrapper classes, Arrays
const javaCoreConceptsPopular = [1, 2, 7, 9, 25, 29, 31, 34, 35, 36, 37, 40, 41];

// Java Collections & Generics
// Popular: List vs Set, ArrayList vs LinkedList, HashMap internals, HashSet, TreeMap, Iterator, ConcurrentModificationException
const javaCollectionsPopular = [1, 2, 3, 4, 5, 8, 9, 10, 12, 15, 18, 20, 25, 30, 35, 40, 45];

// Java Advanced Topics  
// Popular: Exception handling, Multithreading, Synchronization, Thread lifecycle, Deadlock, Executor, volatile
const javaAdvancedPopular = [1, 2, 3, 5, 6, 10, 11, 12, 15, 18, 20, 25, 30, 35, 40, 45, 50];

// Spring Boot Interview Questions
// Popular: IoC, DI, @Autowired, Bean lifecycle, @Component vs @Service, REST API, JPA, Transactions
const springBootPopular = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18, 20, 25, 30, 35, 40];

// Spring Interview Questions
// Popular: Core Spring concepts, Bean scopes, AOP, Transaction management
const springPopular = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 25];

// Database / SQL Interview Questions  
// Popular: JOINs, INDEX, Normalization, ACID, Transactions, Primary/Foreign keys, GROUP BY, HAVING
const databasePopular = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18, 20, 22, 25, 30, 35, 40, 45, 50, 55, 60];

// Configuration map
export const POPULAR_QUESTIONS_CONFIG: Record<string, number[]> = {
    "Java Basics & Program Flow Interview Questions": javaBasicsPopular,
    "Java OOP  Interview Questions": javaOOPPopular,
    "Java Core Concepts Interview Questions": javaCoreConceptsPopular,
    "Java Collections & Generics  Interview Questions": javaCollectionsPopular,
    "Java Advanced Topics  Interview Questions": javaAdvancedPopular,
    "50+ Spring Boot Interview Questions and Answers (2025)": springBootPopular,
    "Top Spring Interview Questions and Answers (2024)": springPopular,
    "Top 100 SQL Interview Questions and Answers (2025)": databasePopular,
};

// Helper function to check if a question is popular
export function isPopularQuestion(topicName: string, questionNumber: number): boolean {
    const config = POPULAR_QUESTIONS_CONFIG[topicName];
    if (!config) return false;
    return config.includes(questionNumber);
}
