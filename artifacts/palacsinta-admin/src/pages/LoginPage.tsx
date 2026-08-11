import { useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

type Role = "admin" | "moderator";

export default function LoginPage({ onLogin }: { onLogin: (role: Role, name: string, permissions: string[]) => void }) {
  const [role, setRole] = useState<Role>("admin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.login(password, role === "moderator" ? username : undefined, role);
      onLogin(res.role ?? role, res.name ?? (role === "admin" ? "Főadmin" : username), res.permissions ?? []);
    } catch (err: unknown) {
      toast({
        title: "Hiba",
        description: err instanceof Error ? err.message : "Hibás jelszó",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-2xl font-bold text-primary">
            palacsinta.com Admin
          </CardTitle>
          <p className="text-sm text-muted-foreground">Csak jogosult hozzáférés</p>
        </CardHeader>
        <CardContent>
          {/* Szerepkör választó */}
          <div className="flex rounded-xl border overflow-hidden mb-5">
            <button
              type="button"
              onClick={() => setRole("admin")}
              className={`flex-1 py-2.5 text-sm font-bold transition-colors ${
                role === "admin"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              👑 Főadmin
            </button>
            <button
              type="button"
              onClick={() => setRole("moderator")}
              className={`flex-1 py-2.5 text-sm font-bold transition-colors ${
                role === "moderator"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              👤 Moderátor
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {role === "moderator" && (
              <Input
                type="text"
                placeholder="Felhasználónév"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            )}
            <Input
              type="password"
              placeholder="Jelszó"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus={role === "admin"}
              required
            />
            <Button
              type="submit"
              className="w-full"
              disabled={loading || !password || (role === "moderator" && !username)}
            >
              {loading ? "Bejelentkezés..." : "Bejelentkezés"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
