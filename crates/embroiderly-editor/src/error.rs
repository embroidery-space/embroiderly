#[derive(Debug, thiserror::Error)]
pub enum Error {
  #[error("Pattern not found: {0}")]
  PatternNotFound(embroiderly_pattern::EmbroiderlyProjectId),
  #[error("Action has not been performed yet")]
  ActionNotPerformed,
  #[error("Stitch not found")]
  StitchNotFound,
  #[error("Cannot remove last layer")]
  CannotRemoveLastLayer,
  #[error("Palette item not found: {0}")]
  PaletteItemNotFound(u32),
  #[error("Palette item with the same brand and number already exists")]
  PaletteItemAlreadyExists,
}

pub type Result<T> = std::result::Result<T, Error>;
