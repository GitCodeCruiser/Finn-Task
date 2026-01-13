import CustomerLayout from '@/layouts/customer-layout';
import { Head } from '@inertiajs/react';

export default function Index() {
    return (
        <CustomerLayout>
            <Head title="Customer Page" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <h1 className="text-2xl font-bold mb-4">Customer Page</h1>
                            <p>
                                Welcome to the customer page. This is a sample page to demonstrate the integration of tracking codes and cookie consent.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </CustomerLayout>
    );
}
