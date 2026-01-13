<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $code
 * @property ?float $discount_percent
 * @property ?float $discount_absolute
 * @property ?int $usage_limit
 * @property int $usage_count
 * @property bool $is_active
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read User $user
 * @property-read Collection<int, Product> $products
 * @property-read Collection<int, Purchase> $purchases
 */
class DiscountCode extends Model
{
    /** @use HasFactory<\Database\Factories\DiscountCodeFactory> */
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'code',
        'discount_percent',
        'discount_absolute',
        'usage_limit',
        'usage_count',
        'is_active',
    ];

    /**
     * The attributes that should be cast.
     */
    public function casts(): array
    {
        return [
            'discount_percent' => 'float',
            'discount_absolute' => 'float',
            'usage_limit' => 'integer',
            'usage_count' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the user that owns the discount code.
     *
     * @phpstan-ignore-next-line
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the products that this discount code applies to.
     *
     * @phpstan-ignore-next-line
     */
    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'discount_code_product')
            ->withTimestamps();
    }

    /**
     * Get the purchases that used this discount code.
     *
     * @phpstan-ignore-next-line
     */
    public function purchases(): HasMany
    {
        return $this->hasMany(Purchase::class);
    }

    /**
     * Check if the discount code can still be used.
     */
    public function canBeUsed(): bool
    {
        if (! $this->is_active) {
            return false;
        }

        if ($this->usage_limit !== null && $this->usage_count >= $this->usage_limit) {
            return false;
        }

        return true;
    }

    /**
     * Increment the usage count atomically.
     */
    public function incrementUsage(): void
    {
        $this->increment('usage_count');
        $this->refresh(); // Lade aktuelle Daten aus der DB
    }

    /**
     * Get the discount amount for a given price.
     */
    public function getDiscountAmount(float $price): float
    {
        if ($price <= 0) {
            return 0;
        }

        if ($this->discount_percent !== null) {
            return ($price * $this->discount_percent) / 100;
        }

        if ($this->discount_absolute !== null) {
            return min($this->discount_absolute, $price); // Don't discount more than the price
        }

        return 0;
    }

    /**
     * Get the final price after applying the discount.
     */
    public function getFinalPrice(float $price): float
    {
        return max(0, $price - $this->getDiscountAmount($price));
    }

    /**
     * Get a human-readable description of the discount.
     */
    public function getDescription(): string
    {
        if ($this->discount_percent !== null) {
            return "{$this->discount_percent}% off";
        }

        if ($this->discount_absolute !== null) {
            return "€{$this->discount_absolute} off";
        }

        return 'Discount';
    }

    /**
     * Check if this discount code applies to a specific product.
     */
    public function appliesToProduct(Product $product): bool
    {
        // Lade die Beziehung nur einmal
        $this->load('products');

        if ($this->products->isEmpty()) {
            return true;  // ← Gibt true zurück
        }

        return $this->products->contains('id', $product->id);  // ← Gibt true/false zurück
    }

    /**
     * Scope to get only active discount codes.
     *
     * @phpstan-ignore-next-line
     */
    public function scopeActive(\Illuminate\Database\Eloquent\Builder $query): \Illuminate\Database\Eloquent\Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope to get only available discount codes (active and not exceeded usage limit).
     *
     * @phpstan-ignore-next-line
     */
    public function scopeAvailable(\Illuminate\Database\Eloquent\Builder $query): \Illuminate\Database\Eloquent\Builder
    {
        return $query->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('usage_limit')
                    ->orWhereRaw('usage_count < usage_limit');
            });
    }

    /**
     * Set the code attribute to uppercase.
     */
    public function setCodeAttribute(string $value): void
    {
        $this->attributes['code'] = strtoupper($value);
    }
}
