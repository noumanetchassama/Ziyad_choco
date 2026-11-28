<?php

namespace App\Http\Requests;

class UpdateProductRequest extends StoreProductRequest
{
    public function rules(): array
    {
        $rules = parent::rules();

        foreach ($rules as $field => $fieldRules) {
            if (in_array('required', $fieldRules, true)) {
                array_unshift($rules[$field], 'sometimes');
            }
        }

        return $rules;
    }
}
