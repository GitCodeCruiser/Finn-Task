<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\TrackingCode;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrackingCodeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(#[CurrentUser] User $user): Response
    {
        $trackingCodes = $user->trackingCodes()
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('settings/TrackingCodes/Index', [
            'trackingCodes' => $trackingCodes,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('settings/TrackingCodes/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, #[CurrentUser] User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'script' => ['required', 'string'],
        ]);

        $user->trackingCodes()->create($validated);

        return redirect()->route('settings.tracking-codes.index')
            ->with('success', 'Tracking code created successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(TrackingCode $trackingCode, #[CurrentUser] User $user): Response
    {
        abort_unless($user->id === $trackingCode->user_id, 404);

        return Inertia::render('settings/TrackingCodes/Edit', [
            'trackingCode' => $trackingCode,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, TrackingCode $trackingCode, #[CurrentUser] User $user): RedirectResponse
    {
        abort_unless($user->id === $trackingCode->user_id, 404);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'script' => ['required', 'string'],
        ]);

        $trackingCode->update($validated);

        return redirect()->route('settings.tracking-codes.index')
            ->with('success', 'Tracking code updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(TrackingCode $trackingCode, #[CurrentUser] User $user): RedirectResponse
    {
        abort_unless($user->id === $trackingCode->user_id, 404);

        $trackingCode->delete();

        return redirect()->route('settings.tracking-codes.index')
            ->with('success', 'Tracking code deleted successfully.');
    }
}
