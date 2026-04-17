import Link from "next/link";

export default function Home() {
  return (
    <div className="card">
      <h2>أهلاً بك</h2>
      <p>
        هذا التطبيق يستعلم عن القضايا عبر تكامل منصة <strong>ناجز للمطورين</strong>.
      </p>
      <p>
        <Link href="/cases">ابدأ بالاستعلام عن قضية &larr;</Link>
      </p>
    </div>
  );
}
