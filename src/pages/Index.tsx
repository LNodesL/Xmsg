import { useState } from "react";
import { encryptMessage } from "@/lib/crypto";
import { Snowfall } from "@/components/Snowfall";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Copy, Lock, Send, Gift, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const [message, setMessage] = useState("");
  const [encryptedUrl, setEncryptedUrl] = useState("");
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleEncrypt = async () => {
    if (!message.trim()) {
      toast.error("Please enter a message to encrypt");
      return;
    }

    setIsEncrypting(true);
    try {
      const { encrypted, key } = await encryptMessage(message);
      
      // Create the URL with encrypted content in query param and key in hash
      const baseUrl = window.location.origin;
      const url = `${baseUrl}/receive?contents=${encodeURIComponent(encrypted)}#${key}`;
      
      setEncryptedUrl(url);
      toast.success("Message encrypted successfully!", {
        description: "Your secure link is ready to share",
      });
    } catch (error) {
      toast.error("Encryption failed", {
        description: "Please try again",
      });
    } finally {
      setIsEncrypting(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(encryptedUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  const handleReset = () => {
    setMessage("");
    setEncryptedUrl("");
    setCopied(false);
  };

  return (
    <div className="min-h-screen relative">
      <Snowfall />
      
      <div className="relative z-10 container max-w-4xl mx-auto px-4 py-12 md:py-16">
        <div className="text-center mb-12">
          <h1 className="text-6xl md:text-7xl font-bold text-gradient-festive mb-4 animate-float">
            Xmsg
          </h1>
          <p className="text-xl text-muted-foreground mb-2">
            Secure Message Encryption
          </p>
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
            <Lock className="w-4 h-4" />
            End-to-end encrypted, frontend-only, no server storage
          </p>
        </div>

        {!encryptedUrl ? (
          <Card className="p-8 shadow-2xl backdrop-blur-sm bg-card/95 border-2">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Gift className="w-4 h-4 text-primary" />
                  Your Secret Message
                </label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your confidential message here..."
                  className="min-h-[200px] text-base resize-none border-2 focus:border-primary transition-colors"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Your message will be encrypted in your browser before sharing
                </p>
              </div>

              <Button
                onClick={handleEncrypt}
                disabled={isEncrypting || !message.trim()}
                size="lg"
                className="w-full text-lg h-14 shadow-lg hover:shadow-xl transition-all"
              >
                {isEncrypting ? (
                  <>
                    <div className="mr-2 h-5 w-5 animate-spin rounded-full border-b-2 border-primary-foreground"></div>
                    Encrypting...
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 h-5 w-5" />
                    Encrypt & Generate Link
                  </>
                )}
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="p-8 shadow-2xl backdrop-blur-sm bg-card/95 border-2">
            <div className="space-y-6">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary/20 mb-4">
                  <CheckCircle2 className="w-8 h-8 text-secondary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  Message Encrypted!
                </h2>
                <p className="text-muted-foreground">
                  Share this secure link with your recipient
                </p>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-semibold text-foreground">
                  Your Secure Link
                </label>
                <div className="flex gap-2">
                  <Input
                    value={encryptedUrl}
                    readOnly
                    className="font-mono text-sm bg-accent/50 border-2"
                  />
                  <Button
                    onClick={handleCopy}
                    variant={copied ? "secondary" : "outline"}
                    size="lg"
                    className="shrink-0"
                  >
                    {copied ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-5 w-5 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="bg-accent/30 rounded-lg p-4 border border-border">
                <p className="text-sm text-muted-foreground">
                  <strong>🔒 Security Note:</strong> The encryption key is embedded in the link's hash fragment (#). 
                  It never reaches any server. Only the person with this complete link can decrypt your message.
                </p>
              </div>

              <Button
                onClick={handleReset}
                variant="outline"
                size="lg"
                className="w-full"
              >
                <Send className="mr-2 h-5 w-5" />
                Send Another Message
              </Button>
            </div>
          </Card>
        )}

        <div className="mt-12 text-center space-y-4">
          <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-primary" />
              <span>AES-256 Encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-secondary" />
              <span>No Server Storage</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
