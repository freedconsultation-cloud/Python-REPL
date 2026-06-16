"use client";

const SNIPPETS = [
  {
    label: "Hello World",
    code: `name = input("What's your name? ") if False else "World"
print(f"Hello, {name}!")`,
  },
  {
    label: "Lists",
    code: `fruits = ["apple", "banana", "cherry"]

for fruit in fruits:
    print(f"I like {fruit}")

print(f"Total: {len(fruits)} fruits")
print(f"Sorted: {sorted(fruits)}")`,
  },
  {
    label: "Functions",
    code: `def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

def add(a, b):
    return a + b

print(greet("Alice"))
print(greet("Bob", "Hi"))
print(f"3 + 4 = {add(3, 4)}")`,
  },
  {
    label: "Loops",
    code: `# for loop
for i in range(1, 6):
    print(f"{i} x {i} = {i * i}")

print()

# while loop
count = 0
while count < 3:
    print(f"count is {count}")
    count += 1`,
  },
  {
    label: "Dicts",
    code: `person = {
    "name": "Alice",
    "age": 30,
    "city": "New York"
}

print(f"Name: {person['name']}")
print(f"Age: {person['age']}")

for key, value in person.items():
    print(f"  {key}: {value}")`,
  },
  {
    label: "Classes",
    code: `class Dog:
    def __init__(self, name, breed):
        self.name = name
        self.breed = breed

    def bark(self):
        return f"{self.name} says: Woof!"

    def __repr__(self):
        return f"Dog({self.name!r}, {self.breed!r})"

rex = Dog("Rex", "German Shepherd")
print(rex)
print(rex.bark())`,
  },
  {
    label: "List Comp",
    code: `numbers = range(1, 11)

# List comprehension
squares = [n ** 2 for n in numbers]
print("Squares:", squares)

# Filtered comprehension
evens = [n for n in numbers if n % 2 == 0]
print("Evens:", evens)

# Nested
pairs = [(x, y) for x in range(1, 4) for y in range(1, 4) if x != y]
print("Pairs:", pairs[:6])`,
  },
  {
    label: "Recursion",
    code: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

for i in range(1, 8):
    print(f"{i}! = {factorial(i)}")

print()
fib = [fibonacci(i) for i in range(10)]
print("Fibonacci:", fib)`,
  },
];

interface Props {
  onSelect: (code: string) => void;
}

export default function Snippets({ onSelect }: Props) {
  return (
    <div
      className="flex items-center gap-2 px-3 py-2 overflow-x-auto border-b shrink-0"
      style={{ borderColor: "var(--border)", background: "var(--bg2)" }}
    >
      <span className="text-[11px] shrink-0" style={{ color: "var(--text3)" }}>
        Examples:
      </span>
      {SNIPPETS.map((s) => (
        <button
          key={s.label}
          onClick={() => onSelect(s.code)}
          className="text-[11px] px-2.5 py-1 rounded shrink-0 transition-all"
          style={{
            background: "var(--bg3)",
            border: "1px solid var(--border2)",
            color: "var(--text2)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = "var(--accent)";
            (e.currentTarget as HTMLElement).style.color = "var(--text)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = "var(--border2)";
            (e.currentTarget as HTMLElement).style.color = "var(--text2)";
          }}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
