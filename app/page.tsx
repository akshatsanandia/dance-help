import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-6 text-center">
      <h1 className="text-4xl font-semibold">Dance Class Helper</h1>
      <Link
        href="/students"
        className="w-full max-w-sm rounded-xl bg-foreground px-6 py-5 text-2xl font-semibold text-background"
      >
        Students
      </Link>
    </main>
  );
}
