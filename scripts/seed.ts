import { config as loadEnv } from "dotenv";
import { initializeApp, cert, applicationDefault } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

loadEnv({ path: ".env.local" });

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
if (!projectId) {
  throw new Error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is required in .env.local");
}

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

if (serviceAccountJson) {
  initializeApp({ credential: cert(JSON.parse(serviceAccountJson)), projectId });
} else {
  initializeApp({ credential: applicationDefault(), projectId });
}

const db = getFirestore();

const professors = [
  { name: "Dr. Maya Patel", department: "Computer Science", university: "State University" },
  { name: "Prof. Daniel Kim", department: "Computer Science", university: "State University" },
  { name: "Dr. Elena Rossi", department: "Mathematics", university: "State University" },
  { name: "Prof. James Carter", department: "Mathematics", university: "State University" },
  { name: "Dr. Priya Nair", department: "Physics", university: "State University" },
  { name: "Prof. Victor Huang", department: "Physics", university: "State University" },
  { name: "Dr. Hannah Lee", department: "Chemistry", university: "State University" },
  { name: "Prof. Omar Rahman", department: "Chemistry", university: "State University" },
  { name: "Dr. Laura Sanchez", department: "Biology", university: "State University" },
  { name: "Prof. Noah Grant", department: "Biology", university: "State University" },
  { name: "Dr. Chloe Martin", department: "Economics", university: "City College" },
  { name: "Prof. Arjun Das", department: "Economics", university: "City College" },
  { name: "Dr. Sophia White", department: "Psychology", university: "City College" },
  { name: "Prof. Leo Turner", department: "Psychology", university: "City College" },
  { name: "Dr. Nia Brooks", department: "History", university: "City College" },
  { name: "Prof. Alex Rivera", department: "History", university: "City College" },
  { name: "Dr. Grace O'Connell", department: "English", university: "Metro University" },
  { name: "Prof. Ethan Moore", department: "English", university: "Metro University" },
  { name: "Dr. Yasmin Ali", department: "Sociology", university: "Metro University" },
  { name: "Prof. Carter Bell", department: "Sociology", university: "Metro University" }
];

const demoUserIds = [
  "demoUser001",
  "demoUser002",
  "demoUser003",
  "demoUser004",
  "demoUser005",
  "demoUser006"
];

const sampleTexts = [
  "Great lectures and very organized. Exams were fair and matched what was taught in class.",
  "Challenging but rewarding. You need to keep up weekly or it gets hard quickly.",
  "Explains concepts clearly and gives useful practice material before tests.",
  "A lot of reading and homework, but office hours were super helpful.",
  "One of the best professors I had. Grading rubric was transparent and clear.",
  "Interesting class with real-world examples. Group projects took significant time.",
  "Fast-paced course. Attend every lecture and do the review sheets.",
  "Tough grader, but feedback on assignments was detailed and helpful."
];

const courseCodes = ["CS101", "CS240", "MATH201", "BIO110", "ECON210", "PSY150", "HIST205", "ENG102", null];
const grades = ["A", "A-", "B+", "B", "B-", "C+", null];
const tagsPool = ["Tough Grader", "Caring", "Inspirational", "Lots of Homework", "Clear Grading", "Participation Matters", "Test Heavy"];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(array: T[]): T {
  return array[randomInt(0, array.length - 1)];
}

function pickTags(): string[] {
  const count = randomInt(0, 3);
  const selected = new Set<string>();
  while (selected.size < count) {
    selected.add(pick(tagsPool));
  }
  return Array.from(selected);
}

async function seed() {
  console.log("Seeding CampusRate...");

  for (const userId of demoUserIds) {
    await db.collection("users").doc(userId).set(
      {
        name: `Demo ${userId.slice(-3)}`,
        email: `${userId.toLowerCase()}@example.com`,
        createdAt: Timestamp.now()
      },
      { merge: true }
    );
  }

  const professorIds: string[] = [];
  for (const professor of professors) {
    const ref = await db.collection("professors").add({
      name: professor.name,
      department: professor.department,
      university: professor.university,
      createdAt: Timestamp.now()
    });
    professorIds.push(ref.id);
  }

  const reviewTarget = randomInt(40, 80);
  const usedPairs = new Set<string>();

  let created = 0;
  while (created < reviewTarget) {
    const professorId = pick(professorIds);
    const userId = pick(demoUserIds);
    const pairKey = `${userId}-${professorId}`;
    if (usedPairs.has(pairKey)) {
      continue;
    }

    usedPairs.add(pairKey);
    const overallRating = randomInt(1, 5);
    const difficulty = randomInt(1, 5);

    await db.collection("reviews").add({
      professorId,
      userId,
      overallRating,
      difficulty,
      wouldTakeAgain: overallRating >= 3 ? Math.random() > 0.2 : Math.random() > 0.7,
      courseCode: pick(courseCodes),
      grade: pick(grades),
      tags: pickTags(),
      reviewText: pick(sampleTexts),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      isDeleted: false
    });
    created += 1;
  }

  console.log(`Seed complete: ${professors.length} professors and ${created} reviews.`);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});