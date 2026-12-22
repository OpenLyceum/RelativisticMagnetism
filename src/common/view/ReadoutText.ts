/**
 * ReadoutText.ts
 *
 * RichText for formatted values: powers of ten arrive as Unicode superscripts, so
 * that the same string can be spoken, and are drawn as real superscripts.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { RichText, type RichTextOptions } from "scenerystack/scenery";
import { superscriptsToMarkup } from "./format.js";

export class ReadoutText extends RichText {
  public constructor(valueProperty: TReadOnlyProperty<string>, options: RichTextOptions) {
    super(new DerivedProperty([valueProperty], superscriptsToMarkup), { isDisposable: false, ...options });
  }
}
