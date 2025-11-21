import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { decryptMessage } from "@/lib/crypto";
import { Snowfall } from "@/components/Snowfall";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertCircle, Gift, Home } from "lucide-react";
import { toast } from "sonner";

const Receive = () => {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const decryptFromUrl = async () => {
      try {
        const contents = searchParams.get("contents");
        const hash = window.location.hash.slice(1); // Remove the # character

        if (!contents || !hash) {
          setError("Invalid link. Missing encrypted content or key.");
          setLoading(false);
          return;
        }

        const decrypted = await decryptMessage(contents, hash);
        setMessage(decrypted);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to decrypt message");
        toast.error("Decryption failed", {
          description: "The message could not be decrypted. Please check your link.",
        });
      } finally {
        setLoading(false);
      }
    };

    decryptFromUrl();
  }, [searchParams]);

  return (
    <div className="min-h-screen relative">
      <Snowfall />
      
      <div className="relative z-10 container max-w-3xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <Link to="/" className="inline-block mb-6">
            <h1 className="text-5xl md:text-6xl font-bold text-gradient-festive mb-2 animate-float">
              Xmsg
            </h1>
          </Link>
          <p className="text-muted-foreground flex items-center justify-center gap-2">
            <Gift className="w-4 h-4" />
            Your encrypted message
          </p>
        </div>

        <Card className="p-8 shadow-lg backdrop-blur-sm bg-card/95">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
              <p className="text-muted-foreground">Decrypting your message...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-destructive mb-2">Decryption Failed</h2>
              <p className="text-muted-foreground mb-6">{error}</p>
              <Button asChild variant="outline">
                <Link to="/">
                  <Home className="w-4 h-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <Gift className="w-16 h-16 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground mb-2">Message Received!</h2>
                <p className="text-sm text-muted-foreground">
                  This message was encrypted and sent securely
                </p>
              </div>
              
              <div className="bg-accent/30 rounded-lg p-6 border border-border">
                <p className="text-lg text-foreground whitespace-pre-wrap break-words">
                  {message}
                </p>
              </div>

              <div className="flex justify-center pt-4">
                <Button asChild size="lg" className="shadow-lg">
                  <Link to="/">
                    Send Your Own Message
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </Card>

        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>🔒 All encryption happens in your browser. No server storage.</p>
        </div>
      </div>
    </div>
  );
};

export default Receive;
