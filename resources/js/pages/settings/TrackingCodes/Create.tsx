import AppLayout from "@/layouts/app-layout";
import SettingsLayout from "@/layouts/settings/layout";
import { Button } from "@/components/ui/button";
import { Head, Link, useForm } from "@inertiajs/react";
import { Loader2 } from "lucide-react";
import TrackingCodeFormFields from "./Partials/TrackingCodeFormFields";
import { FormEvent } from "react";
import { T, useTranslate } from "@tolgee/react";
import { index as indexRoute, store } from "@/routes/settings/tracking-codes";

export default function Create() {
    const { t } = useTranslate();
    const { data, setData, post, processing, errors } = useForm({
        name: "",
        script: "",
    });

    function submit(e: FormEvent) {
        e.preventDefault();
        post(store().url);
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
            title: "Create",
            href: "/settings/tracking-codes/create",
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head
                title={t(
                    "settings.tracking_codes.create.title",
                    "Create Tracking Code"
                )}
            />

            <SettingsLayout>
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                        <h1 className="text-2xl font-bold mb-6">
                            <T
                                keyName="settings.tracking_codes.create.header"
                                defaultValue="Add New Tracking Code"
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
                                        keyName="settings.tracking_codes.create.submit"
                                        defaultValue="Create Tracking Code"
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
