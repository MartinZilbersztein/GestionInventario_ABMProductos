import React from "react";
import { Autocomplete, TextField, Chip, FormControl, FormLabel } from "@mui/material";

export default function SelectMultipleAtributos({ label, atributos = [], value = [], onChange }) {
  const opciones = Array.isArray(atributos)
    ? atributos.map((a) => ({ label: a.nombre, value: a.id }))
    : [];

  // Normalizar value: devolver array de ids
  const valoresNormalizados = Array.isArray(value)
    ? value.map((v) => (typeof v === "object" ? v.id ?? v.value : v))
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
        value={opciones.filter((opt) => valoresNormalizados.includes(opt.value))}
        onChange={(e, newValue) => onChange(newValue.map((v) => v.value))}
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
          <TextField {...params} variant="outlined" placeholder="Selecciona atributos" />
        )}
        sx={{
          "& .MuiOutlinedInput-root": { backgroundColor: "white" },
        }}
        slotProps={{
          popper: {
            sx: { zIndex: 99999 },
          },
        }}
      />
    </FormControl>
  );
}
