import { Autocomplete, TextField, FormControl, FormLabel } from "@mui/material";

export default function SelectSingleAtributo({ label, atributos = [], value, onChange }) {
  const opciones = Array.isArray(atributos)
    ? atributos.map((a) => ({ label: a.nombre, value: a.id }))
    : [];

  // Normalizar valor recibido del form (puede ser null, número, string u objeto)
  let valorNormalizado = null;

  if (value !== null && value !== undefined) {
    if (typeof value === "object") {
      // Objeto tipo {id: X}
      valorNormalizado = Number(value.id ?? value.value);
    } else {
      // String o número
      valorNormalizado = Number(value);
    }
  }

  // Match con opción existente
  const opcionSeleccionada = opciones.find((opt) => Number(opt.value) === valorNormalizado) || null;

  return (
    <FormControl fullWidth>
      <FormLabel sx={{ mb: 1, fontWeight: 500 }}>{label}</FormLabel>

      <Autocomplete
        disablePortal
        options={opciones}
        value={opcionSeleccionada}
        getOptionLabel={(option) => option.label || ""}
        onChange={(_, newValue) => {
          onChange(newValue ? newValue.value : null);
        }}
        renderInput={(params) => (
          <TextField {...params} variant="outlined" placeholder={`Selecciona ${label}`} />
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
