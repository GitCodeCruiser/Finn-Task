import AppLayout from "@/layouts/app-layout";
import SettingsLayout from "@/layouts/settings/layout";
import { Button } from "@/components/ui/button";
import { Head, Link, useForm } from "@inertiajs/react";
import { Loader2 } from "lucide-react";
import TrackingCodeFormFields from "./Partials/TrackingCodeFormFields";
import { FormEvent } from "react";
import { T, useTranslate } from "@tolgee/react";
import { index as indexRoute, update } from "@/routes/settings/tracking-codes";
import { TrackingCode } from "@/types";

interface Props {
    trackingCode: TrackingCode;
}

export default function Edit({ trackingCode }: Props) {
    const { t } = useTranslate();
    const { data, setData, put, processing, errors } = useForm({
        name: trackingCode.name,
        script: trackingCode.script,
    });

    function submit(e: FormEvent) {
        e.preventDefault();
        put(update({ trackingCode: trackingCode.id }).url);
    }

    const breadcrumbs = [
        {
            title: "Settings",
            href: "/settings",
        },
        {
            title: "Tracking Codes",
            href: "/settings/tracking-codes",
        },
        {
            title: "Edit",
            href: `/settings/tracking-codes/${trackingCode.id}/edit`,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head
                title={t("settings.tracking_codes.edit.title", "Edit Tracking Code")}
            />

            <SettingsLayout>
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                        <h1 className="text-2xl font-bold mb-6">
                            <T
                                keyName="settings.tracking_codes.edit.header"
                                defaultValue="Edit Tracking Code"
                            />
                        </h1>

                        <form onSubmit={submit} className="space-y-6">
                            <TrackingCodeFormFields
                                data={data}
                                setData={setData}
                                errors={errors}
                            />

                            <div className="flex justify-end gap-3 pt-4 border-t">
                                <Button variant="ghost" asChild>
                                    <Link href={indexRoute().url}>
                                        <T keyName="common.cancel" defaultValue="Cancel" />
                                    </Link>
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                    <T
                                        keyName="settings.tracking_codes.edit.submit"
                                        defaultValue="Save Changes"
                                    />
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
