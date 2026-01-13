<?php

namespace App\Http\Controllers\MarketingTools;

use App\Models\DiscountCode;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DiscountCodeController
{
    public function index(#[CurrentUser] User $user): Response
    {
        $discountCodes = $user->discountCodes()
            ->with(['products:id,name'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($discountCode) {
                return [
                    'id' => $discountCode->id,
                    'code' => $discountCode->code,
                    'discount_percent' => $discountCode->discount_percent,
                    'discount_absolute' => $discountCode->discount_absolute,
                    'usage_limit' => $discountCode->usage_limit,
                    'usage_count' => $discountCode->usage_count,
                    'is_active' => $discountCode->is_active,
                    'created_at' => $discountCode->created_at->format('M j, Y'),
                    'products' => $discountCode->products->count() > 0
                        ? $discountCode->products->pluck('name')->toArray()
                        : ['All Products'],
                ];
            });

        return Inertia::render('MarketingTools/DiscountCodes/Index', [
            'discountCodes' => $discountCodes,
        ]);
    }

    /**
     * Render the create discount code page
     */
    public function create(#[CurrentUser] User $user): Response
    {
        $products = $user->products()->get(['id', 'name']);
        $productsArray = $products->pluck('name', 'id')->toArray();

        return Inertia::render('MarketingTools/DiscountCodes/Create', [
            'products' => $productsArray,
        ]);
    }

    /**
     * Store a new discount code
     */
    public function store(Request $request, #[CurrentUser] User $user): RedirectResponse
    {
        // Get user's product IDs for validation
        $products = $user->products()->get(['id']);
        $userProductIds = $products->pluck('id')->toArray();

        $uppercaseCode = strtoupper(trim($request->string('code', '')));

        // Validate the request
        /** @var array{
         *     code: string,
         *     discount_percent: ?float,
         *     discount_absolute: ?float,
         *     usage_limit: ?int,
         *     product_ids: ?array<int>,
         *     is_active: bool
         * } $validated */
        $validated = $request->validate([
            'code' => [
                'required',
                'string',
                'max:255',
                'regex:/^[A-Z0-9_-]+$/i',
                // Check if the code already exists for this user -> we have to do this because the code is case insensitive and the code from the request could be in lowercase
                function (string $attribute, mixed $value, \Closure $fail) use ($user, $uppercaseCode): void {
                    $exists = DiscountCode::where('code', $uppercaseCode)
                        ->where('user_id', $user->id)
                        ->exists();

                    if ($exists) {
                        $fail('This discount code already exists.');
                    }
                },
            ],
            'discount_percent' => [
                'nullable',
                'numeric',
                'min:0',
                'max:100',
                Rule::requiredIf(fn () => empty($request->discount_absolute)),
            ],
            'discount_absolute' => [
                'nullable',
                'numeric',
                'min:0',
                Rule::requiredIf(fn () => empty($request->discount_percent)),
            ],
            'usage_limit' => [
                'nullable',
                'integer',
                'min:1',
            ],
            'product_ids' => [
                'nullable',
                'array',
            ],
            'product_ids.*' => [
                'integer',
                Rule::in($userProductIds), // Only allow user's own products
            ],
            'is_active' => [
                'boolean',
            ],
        ], [
            'code.regex' => 'Discount code can only contain letters, numbers, hyphens, and underscores.',
            'discount_percent.required_if' => 'Either percentage or fixed amount is required.',
            'discount_absolute.required_if' => 'Either percentage or fixed amount is required.',
            'product_ids.*.in' => 'You can only select your own products.',
        ]);

        // Ensure only one discount type is set
        if (! empty($validated['discount_percent']) && ! empty($validated['discount_absolute'])) {
            return back()->withErrors(['discount_percent' => 'Only one discount type can be set.']);
        }

        DB::transaction(function () use ($validated, $user, $uppercaseCode) {
            // Create the discount code
            $discountCode = DiscountCode::create([
                'user_id' => $user->id,
                'code' => $uppercaseCode,
                'discount_percent' => $validated['discount_percent'] ?? null,
                'discount_absolute' => $validated['discount_absolute'] ?? null,
                'usage_limit' => $validated['usage_limit'] ?? null,
                'usage_count' => 0,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            // Handle product relationships
            if (! empty($validated['product_ids'])) {
                // Apply to specific products
                $discountCode->products()->attach($validated['product_ids']);
            }
            // If product_ids is empty, it applies to all products (no relationships created)
        });

        return redirect()->route('marketing-tools.discount-codes.index')
            ->with('success', 'Discount code created successfully.');
    }

    /**
     * Render the edit discount code page
     */
    public function edit(DiscountCode $discountCode, #[CurrentUser] User $user): Response
    {
        abort_unless($user->id === $discountCode->user_id, 404);

        $products = $user->products()->get(['id', 'name']);
        $productsArray = $products->pluck('name', 'id')->toArray();

        // Get the product IDs for this discount code
        $productIds = $discountCode->products()->pluck('product_id')->toArray();

        return Inertia::render('MarketingTools/DiscountCodes/Edit', [
            'discountCode' => [
                'id' => $discountCode->id,
                'code' => $discountCode->code,
                'discount_percent' => $discountCode->discount_percent,
                'discount_absolute' => $discountCode->discount_absolute,
                'usage_limit' => $discountCode->usage_limit,
                'usage_count' => $discountCode->usage_count,
                'is_active' => $discountCode->is_active,
                'product_ids' => $productIds,
            ],
            'products' => $productsArray,
        ]);
    }

    /**
     * Update a discount code
     */
    public function update(Request $request, DiscountCode $discountCode, #[CurrentUser] User $user): RedirectResponse
    {
        abort_unless($user->id === $discountCode->user_id, 404);

        // Get user's product IDs for validation
        $products = $user->products()->get(['id']);
        $userProductIds = $products->pluck('id')->toArray();

        $uppercaseCode = strtoupper(trim($request->string('code', '')));

        // Validate the request
        /** @var array{
         *     code: string,
         *     discount_percent: ?float,
         *     discount_absolute: ?float,
         *     usage_limit: ?int,
         *     product_ids: ?array<int>,
         *     is_active: bool
         * } $validated */
        $validated = $request->validate([
            'code' => [
                'required',
                'string',
                'max:255',
                'regex:/^[A-Z0-9_-]+$/i',
                // Check if the code already exists for this user -> we have to do this because the code is case insensitive and the code from the request could be in lowercase
                function (string $attribute, mixed $value, \Closure $fail) use ($user, $discountCode, $uppercaseCode): void {
                    $exists = DiscountCode::where('code', $uppercaseCode)
                        ->where('user_id', $user->id)
                        ->where('id', '!=', $discountCode->id)
                        ->exists();

                    if ($exists) {
                        $fail('This discount code already exists.');
                    }
                },
            ],
            'discount_percent' => [
                'nullable',
                'numeric',
                'min:0',
                'max:100',
                Rule::requiredIf(fn () => empty($request->discount_absolute)),
            ],
            'discount_absolute' => [
                'nullable',
                'numeric',
                'min:0',
                Rule::requiredIf(fn () => empty($request->discount_percent)),
            ],
            'usage_limit' => [
                'nullable',
                'integer',
                'min:1',
            ],
            'product_ids' => [
                'nullable',
                'array',
            ],
            'product_ids.*' => [
                'integer',
                Rule::in($userProductIds), // Only allow user's own products
            ],
            'is_active' => [
                'boolean',
            ],
        ], [
            'code.regex' => 'Discount code can only contain letters, numbers, hyphens, and underscores.',
            'discount_percent.required_if' => 'Either percentage or fixed amount is required.',
            'discount_absolute.required_if' => 'Either percentage or fixed amount is required.',
            'product_ids.*.in' => 'You can only select your own products.',
        ]);

        // Ensure only one discount type is set
        if (! empty($validated['discount_percent']) && ! empty($validated['discount_absolute'])) {
            return back()->withErrors(['discount_percent' => 'Only one discount type can be set.']);
        }

        DB::transaction(function () use ($validated, $discountCode) {
            // Update the discount code
            $discountCode->update([
                'code' => strtoupper($validated['code']),
                'discount_percent' => $validated['discount_percent'] ?? null,
                'discount_absolute' => $validated['discount_absolute'] ?? null,
                'usage_limit' => $validated['usage_limit'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            // Handle product relationships
            $discountCode->products()->detach(); // Remove all existing relationships

            if (! empty($validated['product_ids'])) {
                // Apply to specific products
                $discountCode->products()->attach($validated['product_ids']);
            }
            // If product_ids is empty, it applies to all products (no relationships created)
        });

        return redirect()->route('marketing-tools.discount-codes.index')
            ->with('success', 'Discount code updated successfully.');
    }

    /**
     * Delete a discount code
     */
    public function destroy(DiscountCode $discountCode, #[CurrentUser] User $user): RedirectResponse
    {
        abort_unless($user->id === $discountCode->user_id, 404);

        // Delete the discount code (this will also delete related pivot table entries)
        $discountCode->delete();

        return redirect()->route('marketing-tools.discount-codes.index')
            ->with('success', 'Discount code deleted successfully.');
    }
}
