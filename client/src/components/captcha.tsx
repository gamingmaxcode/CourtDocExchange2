import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface CaptchaComponentProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function CaptchaComponent({ value, onChange, error }: CaptchaComponentProps) {
  const [captchaKey, setCaptchaKey] = useState(0);

  const { data: captchaData } = useQuery({
    queryKey: ["/api/captcha", captchaKey],
    refetchOnWindowFocus: false,
  });

  const refreshCaptcha = () => {
    setCaptchaKey(prev => prev + 1);
    onChange("");
  };

  return (
    <div>
      <Label htmlFor="captcha">Kode Keamanan (CAPTCHA)</Label>
      <div className="flex space-x-3">
        <div className="bg-muted border border-border rounded-md p-3 text-center font-mono text-lg tracking-widest flex-1">
          <span data-testid="captcha-code">
            {captchaData?.captcha || "LOADING"}
          </span>
        </div>
        <Button 
          type="button" 
          variant="outline"
          onClick={refreshCaptcha}
          data-testid="button-refresh-captcha"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>
      <Input
        id="captcha"
        data-testid="input-captcha"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Masukkan kode keamanan"
        className="mt-2"
      />
      {error && (
        <p className="text-sm text-destructive mt-1">{error}</p>
      )}
    </div>
  );
}
