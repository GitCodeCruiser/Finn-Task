import AppLayout from "@/layouts/app-layout";
import SettingsLayout from "@/layouts/settings/layout";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { PageProps, TrackingCode } from "@/types";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { create, destroy, edit } from "@/routes/settings/tracking-codes";
import { T, useTranslate } from "@tolgee/react";
import { PencilIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Props {
    trackingCodes: TrackingCode[];
}

export default function Index({ trackingCodes }: Props) {
    const { t } = useTranslate();
    const { flash } = usePage<PageProps>().props;
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [codeToDelete, setCodeToDelete] = useState<number | null>(null);

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    function handleDelete(id: number) {
        router.delete(destroy({ trackingCode: id }).url, {
            onSuccess: () => {
                setDeleteDialogOpen(false);
                setCodeToDelete(null);
            },
            onError: () => {
                toast.error(
                    t(
                        "settings.tracking_codes.delete.error",
                        "Failed to delete tracking code."
                    )
                );
            },
        });
    }

    function openDeleteDialog(id: number) {
        setCodeToDelete(id);
        setDeleteDialogOpen(true);
    }

    function closeDeleteDialog() {
        setDeleteDialogOpen(false);
        setCodeToDelete(null);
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
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t("settings.tracking_codes.title", "Tracking Codes")} />

            <SettingsLayout>
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            <T
                                keyName="settings.tracking_codes.title"
                                defaultValue="Tracking Codes"
                            />
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            <T
                                keyName="settings.tracking_codes.description"
                                defaultValue="Manage your tracking scripts like Google Analytics or Facebook Pixel."
                            />
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={create().url}>
                            <PlusIcon className="mr-2 h-4 w-4" />
                            <T
                                keyName="settings.tracking_codes.add"
                                defaultValue="Add Tracking Code"
                            />
                        </Link>
                    </Button>
                </div>

                <div className="space-y-4">
                    {trackingCodes.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                            <h3 className="mt-2 text-sm font-semibold text-gray-900">
                                <T
                                    keyName="settings.tracking_codes.empty.title"
                                    defaultValue="No tracking codes"
                                />
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                <T
                                    keyName="settings.tracking_codes.empty.description"
                                    defaultValue="Get started by creating a new tracking code."
                                />
                            </p>
                            <div className="mt-6">
                                <Button asChild>
                                    <Link href={create().url}>
                                        <PlusIcon className="mr-2 h-4 w-4" />
                                        <T
                                            keyName="settings.tracking_codes.add"
                                            defaultValue="Add Tracking Code"
                                        />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {trackingCodes.map((code) => (
                                <div
                                    key={code.id}
                                    className="bg-white rounded-lg border border-gray-100 p-6 shadow-[0px_2px_4px_0px_hsla(0,0%,0%,0.05),0px_1px_2px_0px_hsla(0,0%,0%,0.06)] hover:shadow-md transition-shadow"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-semibold text-lg text-gray-900 truncate pr-2">
                                            {code.name}
                                        </h3>
                                        <div className="flex gap-2 shrink-0">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-muted-foreground hover:text-primary"
                                                asChild
                                            >
                                                <Link
                                                    href={edit({ trackingCode: code.id }).url}
                                                    title={t("common.edit", "Edit")}
                                                >
                                                    <PencilIcon className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                                onClick={() => openDeleteDialog(code.id)}
                                                title={t("common.delete", "Delete")}
                                            >
                                                <TrashIcon className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="text-sm text-muted-foreground line-clamp-3 font-mono bg-gray-50 p-2 rounded">
                                        {code.script}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                <T
                                    keyName="settings.tracking_codes.delete.title"
                                    defaultValue="Delete Tracking Code"
                                />
                            </DialogTitle>
                            <DialogDescription>
                                <T
                                    keyName="settings.tracking_codes.delete.confirmation"
                                    defaultValue="Are you sure you want to delete this tracking code? This action cannot be undone."
                                />
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="ghost" onClick={closeDeleteDialog}>
                                <T keyName="common.cancel" defaultValue="Cancel" />
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={() => codeToDelete && handleDelete(codeToDelete)}
                            >
                                <T keyName="common.delete" defaultValue="Delete" />
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </SettingsLayout>
        </AppLayout>
    );
}
