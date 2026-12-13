import { useEffect, useState } from "react";
import { setToken, type Session } from "./api";
import { AuthPage } from "./pages/AuthPage";
import { BookingsPage } from "./pages/BookingsPage";
import { EventsPage } from "./pages/EventsPage";

const KEY = "session";

function loadSession(): Session | null {
  const session: Session | null = JSON.parse(localStorage.getItem(KEY) ?? "null");
  setToken(session?.token ?? null);
  return session;
}

/** Minimal hash routing keeps the SPA free of a router dependency. */
function useHashRoute() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const update = () => setHash(location.hash);
    addEventListener("hashchange", update);
    return () => removeEventListener("hashchange", update);
  }, []);
  return hash;
}

export function App() {
  const [session, setSession] = useState(loadSession);
  const route = useHashRoute();

  const signIn = (next: Session | null) => {
    setToken(next?.token ?? null);
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
    setSession(next);
  };

  if (!session) return <AuthPage onSignIn={signIn} />;

  const onBookings = route === "#/bookings";
  const tab = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-medium ${active ? "bg-gold text-ink" : "text-white/80 hover:text-white"}`;

  return (
    <>
      <header className="bg-ink text-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4">
          <span className="mr-4 font-display text-2xl font-bold">Marquee<span className="text-gold">.</span></span>
          <a href="#/" className={tab(!onBookings)}>Events</a>
          <a href="#/bookings" className={tab(onBookings)}>My Bookings</a>
          <span className="ml-auto text-sm text-white/70">
            {session.user.name}{session.user.role === "admin" && " · Admin"}
          </span>
          <button className="cursor-pointer text-sm underline" onClick={() => signIn(null)}>Log out</button>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        {onBookings
          ? <BookingsPage onExpired={() => signIn(null)} />
          : <EventsPage isAdmin={session.user.role === "admin"} onExpired={() => signIn(null)} />}
      </main>
    </>
  );
}
