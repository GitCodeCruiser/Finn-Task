import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { T } from "@tolgee/react";

interface Props {
    data: {
        name: string;
        script: string;
    };
    setData: (key: string, value: string) => void;
    errors: Partial<Record<"name" | "script", string>>;
}

export default function TrackingCodeFormFields({
    data,
    setData,
    errors,
}: Props) {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="name">
                    <T keyName="settings.tracking_codes.form.name" defaultValue="Name" />
                </Label>
                <Input
                    id="name"
                    type="text"
                    value={data.name}
                    onChange={(e) => setData("name", e.target.value)}
                    placeholder="e.g. Google Analytics"
                    required
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="script">
                    <T
                        keyName="settings.tracking_codes.form.script"
                        defaultValue="Tracking Code Script (without <script> tags)"
                    />
                </Label>
                <Textarea
                    id="script"
                    value={data.script}
                    onChange={(e) => setData("script", e.target.value)}
                    placeholder="console.log('tracking code');"
                    className="font-mono h-32"
                    required
                />
                {errors.script && (
                    <p className="text-sm text-destructive">{errors.script}</p>
                )}
                <p className="text-sm text-muted-foreground">
                    <T
                        keyName="settings.tracking_codes.form.script_help"
                        defaultValue="Paste the JavaScript code here without the surrounding &lt;script&gt; tags."
                    />
                </p>
            </div>
        </div>
    );
}
