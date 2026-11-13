<?php

namespace App\Http\Requests;

class UpdateProductRequest extends StoreProductRequest
{
    public function rules(): array
    {
        return collect(parent::rules())
            ->map(fn ($rules) => array_map(
                fn ($rule) => $rule === 'required' ? 'sometimes|required' : $rule,
                $rules
            ))
            ->all();
    }
}
