<?php

use App\Http\Controllers\Customer\PageController;
use App\Http\Controllers\Settings\TrackingCodeController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';

Route::get('customer/{user}', [PageController::class, 'show'])->name('customer.show');

Route::resource('settings/tracking-codes', TrackingCodeController::class)
    ->names('settings.tracking-codes')
    ->parameters(['tracking-codes' => 'trackingCode'])
    ->middleware(['auth', 'verified'])
    ->except(['show']);

