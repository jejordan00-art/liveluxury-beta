/**
 * Keyboard Navigation & Focus Manager - Fase 2.C
 * Implementa las reglas de interacción por teclado y trampa de foco según WCAG 2.2 AA (Criterio 2.1.2 Sin trampas de teclado).
 */

export interface FocusTrapOptions {
  focusableSelectors?: string[];
  initialFocusIndex?: number;
  onEscape?: () => void;
}

export class FocusTrapSimulator {
  private elements: string[];
  private currentIndex: number;
  private onEscape?: () => void;
  private triggerElementId: string | null = null;

  constructor(elements: string[], options: FocusTrapOptions = {}) {
    this.elements = elements;
    this.currentIndex = options.initialFocusIndex ?? 0;
    this.onEscape = options.onEscape;
  }

  public setTriggerElement(id: string) {
    this.triggerElementId = id;
  }

  public getTriggerElement(): string | null {
    return this.triggerElementId;
  }

  public getCurrentFocus(): string | null {
    if (this.elements.length === 0) return null;
    return this.elements[this.currentIndex];
  }

  /**
   * Simula pulsación de 'Tab' o 'Shift+Tab'
   */
  public handleTab(shiftKey: boolean): string {
    if (this.elements.length === 0) return '';

    if (shiftKey) {
      this.currentIndex = (this.currentIndex - 1 + this.elements.length) % this.elements.length;
    } else {
      this.currentIndex = (this.currentIndex + 1) % this.elements.length;
    }

    return this.elements[this.currentIndex];
  }

  /**
   * Simula pulsación de tecla 'Escape'
   */
  public handleEscape(): boolean {
    if (this.onEscape) {
      this.onEscape();
      return true;
    }
    return false;
  }
}
