export function semestresEncerrados(semestres, hoje, coordenador) {
  return (semestres ?? [])
    .filter((s) => s.encerrado_em || s.data_fim < hoje)
    .filter((s) => coordenador || !s.encerrado_em || s.publicado_em)
    .sort((a, b) => (a.data_fim < b.data_fim ? 1 : -1))
}
