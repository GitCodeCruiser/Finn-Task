<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\User;
use Inertia\Inertia;

class PageController extends Controller
{
    public function show(User $user)
    {
        $trackingCodes = $user->trackingCodes()->get(['id', 'name', 'script']);

        return Inertia::render('Customer/Index', [
            'tracking_codes' => $trackingCodes,
            'creator' => $user->only(['id', 'name']),
        ]);
    }
}
