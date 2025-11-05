import { href } from "react-router";
import { Images } from "../assets/images";
const {
  blackImagenHome,
  blackImagenDinero,
  blackImagenCarrito,
  blackImagenCategorias,
  blackImagenCliente,
  blackImagenUsuario,
  blackImagenPlantilla,
} = Images;
export const menu = [
  { label: "Inicio", href: "/", icon: blackImagenHome, active: true },
  { label: "Presupuestos", href: "/presupuestos", icon: blackImagenDinero },
  { label: "Clientes", href: "/clientes", icon: blackImagenCliente },
  { label: "Productos", href: "/productos", icon: blackImagenCarrito },
  { label: "Categorías", href: "/categorias", icon: blackImagenCategorias },
  { label: "Atributos", href: "/atributos", icon: blackImagenCategorias },
  { label: "Opcionales", href: "/opcionales", icon: blackImagenCategorias },
  { label: "Usuarios", href: "/usuarios", icon: blackImagenUsuario },
  { label: "Plantilla", href: "/plantilla", icon: blackImagenPlantilla },
];
