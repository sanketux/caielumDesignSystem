---
'@sanketux/web': minor
'@sanketux/react': minor
---

Add Combobox, a field people type in to find a choice in a list. Figma has no Combobox of its own: as its Listbox and Select specs say, it is the Listbox under a typeable Input Field. Typing filters the options, ignoring case and accents, and highlights the first match; Enter picks, Escape closes then clears, Tab moves on without picking, and a status says how many options match. By default only an option can be chosen, and other text goes back on leaving; `allowCustomValue` accepts typed text through a "Use …" option. `multiple` chooses several, shown as selected Chips under the field. From tablet width the list opens under the field; on phones the field opens a tall Bottom sheet with its own search field. `filter={false}`, `onInputChange` and `loading` search a server. `@sanketux/react` exports `Combobox`; Select now shares its list placement with it, unchanged. `@sanketux/web` adds the `cai-combobox` classes: HTML pages use a native `<input list>` with a `<datalist>`, no script, and a group of Checkboxes (`cai-combobox-choices`) for several choices.
