import { useState, type FormEvent } from "react";
import { api, type Session } from "../api";
import { Alert } from "../components/Alert";
import { useAction } from "../useAction";

export function AuthPage({ onSignIn }: { onSignIn: (session: Session) => void }) {
  const [isNew, setIsNew] = useState(false);
  const { run, error, busy } = useAction();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as { name: string; email: string; password: string };
    run(async () => onSignIn(await (isNew ? api.register(data) : api.login(data))));
  };

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <section className="flex flex-col justify-center bg-ink p-10 text-white">
        <h1 className="text-5xl font-bold">Marquee<span className="text-gold">.</span></h1>
        <p className="mt-4 max-w-sm text-lg text-white/70">Concerts, conferences, matches and plays. Find your night and grab a seat.</p>
      </section>
      <section className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
          <h2 className="text-2xl font-bold">{isNew ? "Create account" : "Welcome back"}</h2>
          {isNew && <label className="block text-sm font-medium">Name<input className="field mt-1" name="name" required /></label>}
          <label className="block text-sm font-medium">Email<input className="field mt-1" name="email" type="email" required /></label>
          <label className="block text-sm font-medium">Password
            <input className="field mt-1" name="password" type="password" minLength={isNew ? 8 : undefined} required />
          </label>
          <Alert message={error} />
          <button className="btn w-full" disabled={busy}>{isNew ? "Register" : "Log in"}</button>
          <button type="button" className="w-full cursor-pointer text-sm underline" onClick={() => setIsNew(!isNew)}>
            {isNew ? "Have an account? Log in" : "New here? Register"}
          </button>
        </form>
      </section>
    </div>
  );
}
