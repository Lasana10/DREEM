import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { useLanguage } from "../lib/useLanguage";
import { isDemoMode, isSupabaseConfigured, supabase } from "../lib/supabase";

export default function AuthGate({ children }: { children: ReactNode }) {
  const {text:t,language,toggle}=useLanguage();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!isSupabaseConfigured);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"sign-in" | "activate">("sign-in");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => data.subscription.unsubscribe();
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("Signing in…");
    const values = new FormData(event.currentTarget);
    const { error } = await supabase!.auth.signInWithPassword({ email:String(values.get("email")), password:String(values.get("password")) });
    setMessage(error ? error.message : "Signed in.");
  }

  async function activateFounder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Creating your protected founder account…");
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email") ?? "").trim();
    const password = String(values.get("password") ?? "");
    const { data, error } = await supabase!.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage(data.session
      ? "Founder account activated."
      : "Check your email to confirm the account, then return and sign in.");
    if (!data.session) setMode("sign-in");
  }

  if (!ready) return <div className="auth-screen"><div className="auth-card"><strong>DREEM</strong><p>Securing your school workspace…</p></div></div>;
  if (!isSupabaseConfigured && isDemoMode) return <>{children}<div className="demo-banner">Demo workspace · no real school records are being used</div></>;
  if (!isSupabaseConfigured) return <div className="auth-screen"><div className="auth-card"><strong>DREEM</strong><h1>Configuration required</h1><p>This deployment is not connected to the authorised DREEM Supabase project.</p></div></div>;
  if (!session) return <main className="auth-screen institution-auth">
    <section className="auth-identity">
      <div className="auth-wordmark"><span>D</span><strong>DREEM</strong></div>
      <div className="auth-editorial"><span>{t("INSTITUTIONAL OPERATING SYSTEM","SYSTÈME D’EXPLOITATION INSTITUTIONNEL")}</span><h1>{t("The school. In one working environment.","L’école, dans un espace de travail commun.")}</h1><p>{t("Teaching, records, resources and school operations, connected through individual responsibilities.","Enseignement, dossiers, ressources et opérations, reliés par les responsabilités de chacun.")}</p></div>
      <div className="auth-footer">{t("Resolve · Prevent · Empower · Innovate · Compound","Résoudre · Prévenir · Autonomiser · Innover · Capitaliser")}</div>
    </section>
    <section className="auth-entry">
      <div className="auth-entry-top"><span>{t("Protected institutional access","Accès institutionnel protégé")}</span><button type="button" onClick={toggle} aria-label={t("Switch to French","Passer en anglais")}>{language==="en"?"FR":"EN"}</button></div>
      <form className="auth-card" onSubmit={mode === "activate" ? activateFounder : signIn}>
        <h1>{mode==="activate"?t("Activate the founder account","Activer le compte fondateur"):t("Enter your school workspace","Accéder à votre espace scolaire")}</h1>
        <p>{mode==="activate"?t("Only the protected founder email authorised in DREEM can create the first school.","Seule l’adresse du fondateur autorisée dans DREEM peut créer le premier établissement."):t("Use the staff, parent or learner account issued by your school.","Utilisez le compte personnel, parent ou élève fourni par votre établissement.")}</p>
        <label>{t("Email","Adresse e-mail")}<input type="email" name="email" required autoComplete="email"/></label>
        <label>{t("Password","Mot de passe")}<input type="password" name="password" required minLength={8} autoComplete={mode==="activate"?"new-password":"current-password"}/></label>
        {message&&<small role="status">{message}</small>}
        <button type="submit">{mode==="activate"?t("Activate founder securely","Activer le compte fondateur"):t("Sign in securely","Se connecter")}</button>
        <button type="button" onClick={()=>{setMessage("");setMode(current=>current==="sign-in"?"activate":"sign-in");}}>{mode==="activate"?t("Return to sign in","Retour à la connexion"):t("First founder? Activate account","Fondateur ? Activer le compte")}</button>
      </form>
    </section>
  </main>;
  return <>{children}</>;
}
