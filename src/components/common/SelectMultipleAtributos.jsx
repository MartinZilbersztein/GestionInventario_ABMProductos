import React from "react";
import { Autocomplete, TextField, Chip, FormControl, FormLabel } from "@mui/material";

export default function SelectMultipleAtributos({
  label,
  atributos = [],
  value = [],
  onChange,
  disabled = false,
}) {
  const opciones = Array.isArray(atributos)
    ? atributos.map((a) => ({ label: a.nombre, value: a.id }))
    : [];

  // Normalizar value: devolver array de ids (number)
  const valoresNormalizados = Array.isArray(value)
    ? value.map((v) => (typeof v === "object" ? Number(v.id ?? v.value) : Number(v)))
    : [];

  return (
    <FormControl fullWidth>
      <FormLabel sx={{ mb: 1, fontWeight: 500 }}>{label}</FormLabel>

      <Autocomplete
        multiple
        disablePortal
        disableCloseOnSelect
        options={opciones}
        getOptionLabel={(option) => option.label || ""}
        value={opciones.filter((opt) => valoresNormalizados.includes(Number(opt.value)))}
        onChange={(e, newValue) => onChange(newValue.map((v) => Number(v.value)))}
        renderTags={(selected, getTagProps) =>
          selected.map((option, index) => (
            <Chip
              label={option.label}
              {...getTagProps({ index })}
              key={option.value}
              sx={{ background: "#e5e7eb" }}
            />
          ))
        }
        renderInput={(params) => (
          <TextField
            {...params}
            variant="outlined"
            placeholder={`Selecciona ${label}`}
            disabled={disabled}
          />
        )}
        sx={{
          "& .MuiOutlinedInput-root": { backgroundColor: "white" },
          pointerEvents: disabled ? "none" : "auto",
          opacity: disabled ? 0.6 : 1,
        }}
        disabled={disabled}
        slotProps={{
          popper: {
            sx: { zIndex: 99999 },
          },
        }}
      />
    </FormControl>
  );
}
