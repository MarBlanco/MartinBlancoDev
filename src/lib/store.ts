import * as THREE from "three";
import { create } from "zustand";

type State = {
  /** punto del mundo hacia el que el avatar estira la mano */
  target: THREE.Vector3 | null;
  /** id de lo que se está presionando */
  activeId: string | null;
  /** true mientras el dedo "toca" el botón */
  pressing: boolean;
  /** sección abierta en el overlay */
  open: string | null;
  hovered: string | null;
  /** panel del asistente (robot) abierto */
  assistant: boolean;
  setAssistant: (v: boolean) => void;
  /** abre una sección al instante (sin animación del avatar) */
  show: (id: string) => void;
  select: (id: string, pos: THREE.Vector3) => void;
  close: () => void;
  hover: (id: string | null) => void;
};

let reachTimer: ReturnType<typeof setTimeout> | undefined;
let retractTimer: ReturnType<typeof setTimeout> | undefined;

export const useStore = create<State>((set) => ({
  target: null,
  activeId: null,
  pressing: false,
  open: null,
  hovered: null,
  assistant: false,
  setAssistant: (v) => set({ assistant: v }),
  show: (id) => set({ open: id, assistant: false }),
  select: (id, pos) => {
    clearTimeout(reachTimer);
    clearTimeout(retractTimer);
    set({ target: pos.clone(), activeId: id, pressing: false, open: null });
    // la mano llega -> presiona -> se abre el panel
    reachTimer = setTimeout(() => set({ pressing: true, open: id }), 650);
    // después de presionar, la mano vuelve al teclado
    retractTimer = setTimeout(
      () => set({ target: null, pressing: false, activeId: null }),
      1400,
    );
  },
  close: () => set({ open: null }),
  hover: (id) => set({ hovered: id }),
}));
