import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { apiPost } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";
import logo from "@/assets/logo.jpg";
import { Diagnostics } from "@/components/Diagnostics";

const LoginPage = () => {
  const { signIn, user } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("ytk_seed_done")) return;
    apiPost("seed-admin.php")
      .then(() => localStorage.setItem("ytk_seed_done", "1"))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) nav("/", { replace: true });
  }, [user, nav]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await signIn(username.trim(), password);
    setBusy(false);
    if (error) toast.error(error);
    else toast.success("Welcome");
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden bg-[#FAEEE5]">
      {busy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-label="Signing in" />
        </div>
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#FAEEE5] via-[#F6E8DD] to-[#EFE0D2]" />
      <div className="absolute -top-28 -left-28 w-[22rem] h-[22rem] rounded-full bg-[#18334B]/20 blur-3xl -z-10" />
      <div className="absolute -bottom-28 -right-28 w-[20rem] h-[20rem] rounded-full bg-[#C0B79F]/30 blur-3xl -z-10" />

      <Card className="w-full max-w-sm my-auto rounded-[22px] border border-[#254A67] bg-[#18334B] text-[#FAEEE5] shadow-[0_22px_50px_rgba(24,51,75,0.28)]">
        <CardHeader className="text-center space-y-3 pb-2">
          <img
            src={logo}
            alt="Daily Seva Tracker logo"
            className="mx-auto h-36 sm:h-40 w-auto object-contain animate-fade-in drop-shadow-md"
          />
          <CardDescription className="text-[#8AABBE]">Sign in with your username to continue</CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="u" className="text-[11px] uppercase tracking-wider text-[#8AABBE]">Username</Label>
              <Input id="u" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required className="h-11 rounded-xl border-[#2D5472] bg-[#1E3F5A] text-[#FAEEE5] placeholder:text-[#B7A892]/60" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p" className="text-[11px] uppercase tracking-wider text-[#8AABBE]">Password</Label>
              <Input id="p" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className="h-11 rounded-xl border-[#2D5472] bg-[#1E3F5A] text-[#FAEEE5] placeholder:text-[#B7A892]/60" />
            </div>
            <Button type="submit" className="w-full h-11 rounded-xl border-0 bg-[#FAEEE5] text-[#18334B] hover:bg-[#F0E0D0] font-semibold" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-8 mb-4 animate-fade-in z-20">
        <Diagnostics />
      </div>
    </div>
  );
};

export default LoginPage;
