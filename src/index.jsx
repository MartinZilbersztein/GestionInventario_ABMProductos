import React from "react";
import { LogOut } from "./LogOut";
import { MoleculaBoton } from "./MoleculaBoton";
import { MoleculaHeader } from "./MoleculaHeader";
import { OrganismoMenu } from "./OrganismoMenu";
import { Settings } from "./Settings";
import { ShoppingCart } from "./ShoppingCart";
import { User } from "./User";
import icon from "./icon.svg";
import image1 from "./image.svg";
import messageEdit from "./message-edit.png";
import vector2 from "./vector-2.svg";
import vector3 from "./vector-3.svg";
import vector4 from "./vector-4.svg";
import vector5 from "./vector-5.svg";
import vector6 from "./vector-6.svg";
import vector7 from "./vector-7.svg";
import vector8 from "./vector-8.svg";
import vector9 from "./vector-9.svg";
import vector10 from "./vector-10.svg";
import vector11 from "./vector-11.svg";
import vector from "./vector.svg";

export const Index = () => {
  return (
    <div className="bg-neutral-200 w-full min-w-[1440px] h-[1024px] relative">
      <MoleculaBoton
        className="!absolute !left-80 !top-[216px]"
        tomoTextoBotonesText="241"
        tomoTextoParametroText="Presupuestos"
      />
      <ShoppingCart size="forty-eight" />
      <MoleculaBoton
        className="!absolute !left-[1070px] !top-[217px]"
        tomoBaseBotonTomoBaseBotonClassName="!h-full !absolute !left-0 !bg-[#26ac24] !w-full !top-0"
        tomoTextoBotonesText="45"
        tomoTextoParametroText="Clientes"
      />
      <MoleculaBoton
        className="!absolute !left-[1070px] !top-[445px]"
        tomoBaseBotonTomoBaseBotonClassName="!h-full !absolute !left-0 !bg-[#757070] !w-full !top-0"
        tomoTextoBotonesText="18"
        tomoTextoParametroText="Ajustes"
      />
      <MoleculaBoton
        className="!absolute !left-[695px] !top-[216px]"
        tomoBaseBotonTomoBaseBotonClassName="!h-full !absolute !left-0 !bg-[#d59d1c] !w-full !top-0"
        tomoTextoBotonesText="18"
        tomoTextoParametroText="Productos"
      />
      <MoleculaBoton
        className="!absolute !left-80 !top-[445px]"
        tomoBaseBotonTomoBaseBotonClassName="!h-full !absolute !left-0 !bg-[#de2553] !w-full !top-0"
        tomoTextoBotonesText="4"
        tomoTextoParametroText="Usuarios"
      />
      <MoleculaBoton
        className="!absolute !left-[695px] !top-[444px]"
        tomoBaseBotonTomoBaseBotonClassName="!h-full !absolute !left-0 !bg-[#901eca] !w-full !top-0"
        tomoTextoBotonesText="1"
        tomoTextoParametroText="Plantilla"
      />
      <img
        className="absolute w-[5.00%] h-[6.54%] top-[23.90%] left-[50.26%]"
        alt="Icon"
        src={icon}
      />

      <div className="absolute w-[5.63%] h-[7.91%] top-[45.70%] left-[76.46%]">
        <img
          className="absolute w-[25.00%] h-[25.00%] top-[35.03%] left-[35.03%]"
          alt="Vector"
          src={vector}
        />

        <img
          className="absolute w-[83.38%] h-[78.66%] top-[8.20%] left-[5.86%]"
          alt="Vector"
          src={image1}
        />

        <img
          className="absolute w-full h-full top-[-343.21%] left-[297.53%]"
          alt="Vector"
          src={vector2}
        />
      </div>

      <div className="absolute w-[93px] h-[93px] top-[232px] left-[1094px] flex">
        <div className="flex-1 w-[93px] relative">
          <img
            className="absolute w-[83.33%] h-[83.33%] top-[6.18%] left-[6.18%]"
            alt="Vector"
            src={vector3}
          />

          <img
            className="absolute w-[12.50%] h-[12.50%] top-[25.97%] left-[56.18%]"
            alt="Vector"
            src={vector4}
          />

          <img
            className="absolute w-[12.50%] h-[12.50%] top-[25.97%] left-[27.02%]"
            alt="Vector"
            src={vector5}
          />

          <img
            className="absolute w-[37.50%] h-[22.50%] top-[53.27%] left-[29.10%]"
            alt="Vector"
            src={vector6}
          />

          <img
            className="absolute w-full h-full top-[-298.92%] left-[259.14%]"
            alt="Vector"
            src={vector7}
          />
        </div>
      </div>

      <img
        className="absolute w-[7.50%] h-[10.55%] top-[43.95%] left-[49.58%]"
        alt="Message edit"
        src={messageEdit}
      />

      <div className="absolute w-[104px] h-[104px] top-[226px] left-[335px] flex">
        <div className="flex-1 w-[104px] relative">
          <img
            className="absolute w-[27.79%] h-[38.83%] top-[28.66%] left-[34.21%]"
            alt="Vector"
            src={vector8}
          />

          <img
            className="absolute w-0 h-[50.00%] top-[23.08%] left-[48.08%]"
            alt="Vector"
            src={vector9}
          />

          <img
            className="absolute w-[83.33%] h-[83.33%] top-[6.41%] left-[6.41%]"
            alt="Vector"
            src={vector10}
          />

          <img
            className="absolute w-full h-full top-[-267.31%] left-[231.73%]"
            alt="Vector"
            src={vector11}
          />
        </div>
      </div>

      <User className="!absolute !top-[471px] !left-[351px] !w-[78px] !h-[78px]" />
      <div className="absolute top-7 left-[280px] w-[1160px] h-10 flex">
        <MoleculaHeader
          avatarAvatar="avatar-3.svg"
          className="!-mt-7 !-ml-0.5 ![position:unset] !left-[unset] !top-[unset]"
        />
      </div>

      <OrganismoMenu
        atomoIconoIcon="icon-6.svg"
        atomoIconoPersonalAtomoIconoPersonalClassName="!absolute bg-[url(/user.svg)] !-left-px !top-[285px]"
        className="!absolute !left-0 !top-0"
        elgaMetales="image.png"
        listMenuHomeColor="#1570EF"
        listMenuIcon={<Settings className="!relative !w-6 !h-6" />}
        override={<LogOut className="!relative !w-6 !h-6" />}
      />
    </div>
  );
};
