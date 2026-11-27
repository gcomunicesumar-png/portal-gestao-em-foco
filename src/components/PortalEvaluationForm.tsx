import React, { useState } from 'react';

const GOOGLE_FORM_ACTION_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSfaDko5aHZ93vzXGimDvRZgJV6NSWW_hEcuH-4DZyCicmJdKA/formResponse';

const VINCULO_OPTIONS = [
  'Estou matriculado',
  'Sou egresso',
  'Não estou matriculado e não sou egresso',
] as const;

const DESCOBERTA_OPTIONS = [
  'Através do Studeo',
  'Através de Comunicado (via fale com o mediador)',
  'Através do Instagram',
  'Pesquisa realizada no Google',
  'Grupos de Whatsapp',
  'Indicação de um colega',
  'Outro:',
] as const;

const SCALE_VALUES = ['1', '2', '3', '4', '5'] as const;

interface PortalEvaluationFormProps {
  instanceId: 'home' | 'modal';
  onShowToast?: (message: string) => void;
  onClose?: () => void;
}

interface FormErrors {
  vinculo?: string;
  descoberta?: string;
  descobertaOutro?: string;
  navegacao?: string;
  contribuicao?: string;
  impressaoGeral?: string;
  submit?: string;
}

export const PortalEvaluationForm: React.FC<PortalEvaluationFormProps> = ({
  instanceId,
  onShowToast,
  onClose,
}) => {
  const [vinculo, setVinculo] = useState<string>('');
  const [descoberta, setDescoberta] = useState<string>('');
  const [descobertaOutro, setDescobertaOutro] = useState<string>('');
  const [navegacao, setNavegacao] = useState<string>('');
  const [contribuicao, setContribuicao] = useState<string>('');
  const [impressaoGeral, setImpressaoGeral] = useState<string>('');
  const [sugestoes, setSugestoes] = useState<string>('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const resetForm = () => {
    setVinculo('');
    setDescoberta('');
    setDescobertaOutro('');
    setNavegacao('');
    setContribuicao('');
    setImpressaoGeral('');
    setSugestoes('');
    setErrors({});
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!vinculo) {
      nextErrors.vinculo = 'Selecione uma opção para informar seu vínculo.';
    }
    if (!descoberta) {
      nextErrors.descoberta = 'Selecione por onde conheceu o portal.';
    } else if (descoberta === 'Outro:' && !descobertaOutro.trim()) {
      nextErrors.descobertaOutro = 'Especifique por onde ficou sabendo do portal.';
    }
    if (!navegacao) {
      nextErrors.navegacao = 'Selecione uma nota de 1 a 5 para a navegação.';
    }
    if (!contribuicao) {
      nextErrors.contribuicao = 'Selecione uma nota de 1 a 5 para a contribuição dos recursos.';
    }
    if (!impressaoGeral) {
      nextErrors.impressaoGeral = 'Selecione uma nota de 1 a 5 para suas impressões gerais.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const params = new URLSearchParams();
      params.append('entry.320857805', vinculo);

      if (descoberta === 'Outro:') {
        params.append('entry.1730763824', '__other_option__');
        params.append('entry.1730763824.other_option_response', descobertaOutro.trim());
      } else {
        params.append('entry.1730763824', descoberta);
      }

      params.append('entry.647660440', navegacao);
      params.append('entry.1764606215', contribuicao);
      params.append('entry.155116237', impressaoGeral);

      if (sugestoes.trim()) {
        params.append('entry.266070619', sugestoes.trim());
      } else {
        params.append('entry.266070619', '');
      }

      await fetch(GOOGLE_FORM_ACTION_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: params,
      });

      resetForm();
      setIsSubmitted(true);
      if (onShowToast) {
        onShowToast('Avaliação enviada com sucesso!');
      }
    } catch {
      setErrors({
        submit: 'Não foi possível enviar sua avaliação agora. Verifique sua conexão e tente novamente.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="py-8 px-4 sm:px-6 text-center animate-fadeIn">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center text-2xl mx-auto mb-4 shadow-sm">
          <i className="fa-solid fa-circle-check"></i>
        </div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-blue font-heading block mb-1">
          OPINIÃO REGISTRADA
        </span>
        <h4 className="text-xl sm:text-2xl font-extrabold text-navy-900 font-heading mb-2">
          Muito obrigado pela sua participação!
        </h4>
        <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed mb-6">
          Sua avaliação sobre o <strong>Portal Gestão em Foco</strong> foi enviada e nos ajudará a aprimorar continuamente os conteúdos, ferramentas e orientações do curso.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              resetForm();
              setIsSubmitted(false);
            }}
            className="px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-navy-900 font-bold text-xs font-heading transition-colors cursor-pointer"
          >
            Enviar outra avaliação
          </button>
          {onClose && (
            <button
              type="button"
              onClick={() => {
                setIsSubmitted(false);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs font-heading transition-colors cursor-pointer"
            >
              Fechar
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Cabeçalho do formulário */}
      <div className="border-b border-slate-200/80 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-brand-blue flex items-center justify-center text-lg shrink-0">
            <i className="fa-solid fa-clipboard-check"></i>
          </div>
          <div className="min-w-0">
            <h3 className="text-lg sm:text-xl font-extrabold text-navy-900 font-heading leading-tight">
              Sobre o Portal Gestão em Foco
            </h3>
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mt-2">
              Neste breve questionário, gostaríamos de saber a sua opinião sobre o PORTAL GESTÃO EM FOCO. Nosso objetivo é colher percepções, e a partir delas entender o que está ok, e o que precisamos melhorar. Portanto, sua contribuição é fundamental para nós. Muito obrigado!
            </p>
            <p className="text-[11px] font-semibold text-rose-600 mt-2.5">
              * Indica uma pergunta obrigatória
            </p>
          </div>
        </div>
      </div>

      {/* Resumo de erro */}
      {Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5"
        >
          <i className="fa-solid fa-circle-exclamation mt-0.5 shrink-0"></i>
          <span>
            {errors.submit || 'Por favor, preencha todos os campos obrigatórios destacados abaixo antes de enviar.'}
          </span>
        </div>
      )}

      {/* Pergunta 1: entry.320857805 */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs sm:text-sm font-bold text-navy-900 font-heading leading-snug">
          Você está matriculado em algum curso, ou é egresso da EAD Unicesumar? *
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          {VINCULO_OPTIONS.map((option) => {
            const selected = vinculo === option;
            return (
              <label
                key={option}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                  selected
                    ? 'border-brand-blue bg-blue-50/70 text-navy-900 ring-1 ring-brand-blue/30'
                    : errors.vinculo
                    ? 'border-rose-300 bg-white text-slate-700 hover:border-brand-blue/60'
                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-brand-blue/60 hover:bg-white'
                }`}
              >
                <input
                  type="radio"
                  name={`eval-${instanceId}-320857805`}
                  value={option}
                  checked={selected}
                  onChange={() => {
                    setVinculo(option);
                    if (errors.vinculo) setErrors((prev) => ({ ...prev, vinculo: undefined }));
                  }}
                  className="accent-[#0056b3] w-4 h-4 shrink-0"
                />
                <span className="leading-snug">{option}</span>
              </label>
            );
          })}
        </div>
        {errors.vinculo && (
          <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1.5">
            <i className="fa-solid fa-triangle-exclamation"></i> {errors.vinculo}
          </p>
        )}
      </fieldset>

      {/* Pergunta 2: entry.1730763824 */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs sm:text-sm font-bold text-navy-900 font-heading leading-snug">
          Por onde ficou sabendo do Portal Gestão em Foco? *
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {DESCOBERTA_OPTIONS.map((option) => {
            const selected = descoberta === option;
            return (
              <label
                key={option}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                  selected
                    ? 'border-brand-blue bg-blue-50/70 text-navy-900 ring-1 ring-brand-blue/30'
                    : errors.descoberta
                    ? 'border-rose-300 bg-white text-slate-700 hover:border-brand-blue/60'
                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-brand-blue/60 hover:bg-white'
                }`}
              >
                <input
                  type="radio"
                  name={`eval-${instanceId}-1730763824`}
                  value={option}
                  checked={selected}
                  onChange={() => {
                    setDescoberta(option);
                    setErrors((prev) => ({
                      ...prev,
                      descoberta: undefined,
                      descobertaOutro: option === 'Outro:' ? prev.descobertaOutro : undefined,
                    }));
                  }}
                  className="accent-[#0056b3] w-4 h-4 shrink-0"
                />
                <span className="leading-snug">{option}</span>
              </label>
            );
          })}
        </div>

        {descoberta === 'Outro:' && (
          <div className="pt-1">
            <input
              type="text"
              value={descobertaOutro}
              onChange={(e) => {
                setDescobertaOutro(e.target.value);
                if (errors.descobertaOutro) {
                  setErrors((prev) => ({ ...prev, descobertaOutro: undefined }));
                }
              }}
              placeholder="Descreva aqui por onde ficou sabendo..."
              className={`w-full rounded-xl border px-4 py-2.5 text-xs sm:text-sm outline-none transition-all bg-white ${
                errors.descobertaOutro
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20'
              }`}
            />
            {errors.descobertaOutro && (
              <p className="text-[11px] font-semibold text-rose-600 mt-1.5 flex items-center gap-1.5">
                <i className="fa-solid fa-triangle-exclamation"></i> {errors.descobertaOutro}
              </p>
            )}
          </div>
        )}

        {errors.descoberta && (
          <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1.5">
            <i className="fa-solid fa-triangle-exclamation"></i> {errors.descoberta}
          </p>
        )}
      </fieldset>

      {/* Pergunta 3: entry.647660440 */}
      <fieldset className="space-y-2.5 bg-slate-50/70 p-4 rounded-xl border border-slate-200/80">
        <legend className="text-xs sm:text-[13px] font-bold text-navy-900 font-heading leading-relaxed">
          Em relação à navegação pelo Portal Gestão em Foco, como você avalia a facilidade para encontrar e acessar as seções e os conteúdos disponíveis? Avalie utilizando uma escala de 1 a 5, em que: 1. Muito difícil e 5. Muito fácil. *
        </legend>
        <div className="pt-1">
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {SCALE_VALUES.map((val) => {
              const selected = navegacao === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setNavegacao(val);
                    if (errors.navegacao) setErrors((prev) => ({ ...prev, navegacao: undefined }));
                  }}
                  aria-pressed={selected}
                  className={`h-11 rounded-xl border font-heading font-extrabold text-sm transition-all cursor-pointer ${
                    selected
                      ? 'bg-brand-blue text-white border-brand-blue shadow-sm ring-2 ring-brand-blue/25'
                      : errors.navegacao
                      ? 'bg-white text-slate-700 border-rose-300 hover:border-brand-blue'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue hover:text-brand-blue'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mt-2 px-0.5">
            <span>1. Muito difícil</span>
            <span>5. Muito fácil</span>
          </div>
        </div>
        {errors.navegacao && (
          <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1.5">
            <i className="fa-solid fa-triangle-exclamation"></i> {errors.navegacao}
          </p>
        )}
      </fieldset>

      {/* Pergunta 4: entry.1764606215 */}
      <fieldset className="space-y-2.5 bg-slate-50/70 p-4 rounded-xl border border-slate-200/80">
        <legend className="text-xs sm:text-[13px] font-bold text-navy-900 font-heading leading-relaxed">
          Em relação aos conteúdos, orientações e ferramentas disponíveis no Portal Gestão em Foco, o quanto você considera que esses recursos contribuem para sua jornada acadêmica? Avalie utilizando uma escala de 1 a 5, em que: 1. Não contribuem e 5. Contribuem muito. *
        </legend>
        <div className="pt-1">
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {SCALE_VALUES.map((val) => {
              const selected = contribuicao === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setContribuicao(val);
                    if (errors.contribuicao) setErrors((prev) => ({ ...prev, contribuicao: undefined }));
                  }}
                  aria-pressed={selected}
                  className={`h-11 rounded-xl border font-heading font-extrabold text-sm transition-all cursor-pointer ${
                    selected
                      ? 'bg-brand-blue text-white border-brand-blue shadow-sm ring-2 ring-brand-blue/25'
                      : errors.contribuicao
                      ? 'bg-white text-slate-700 border-rose-300 hover:border-brand-blue'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue hover:text-brand-blue'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mt-2 px-0.5">
            <span>1. Não contribuem</span>
            <span>5. Contribuem muito</span>
          </div>
        </div>
        {errors.contribuicao && (
          <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1.5">
            <i className="fa-solid fa-triangle-exclamation"></i> {errors.contribuicao}
          </p>
        )}
      </fieldset>

      {/* Pergunta 5: entry.155116237 */}
      <fieldset className="space-y-2.5 bg-slate-50/70 p-4 rounded-xl border border-slate-200/80">
        <legend className="text-xs sm:text-[13px] font-bold text-navy-900 font-heading leading-relaxed">
          Em relação as suas impressões gerais sobre o Portal Gestão em Foco: selecione um número de 1 a 5, onde 1 significa que você não gostou nem um pouco, e 5 significa que você gostou muito. *
        </legend>
        <div className="pt-1">
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {SCALE_VALUES.map((val) => {
              const selected = impressaoGeral === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setImpressaoGeral(val);
                    if (errors.impressaoGeral) setErrors((prev) => ({ ...prev, impressaoGeral: undefined }));
                  }}
                  aria-pressed={selected}
                  className={`h-11 rounded-xl border font-heading font-extrabold text-sm transition-all cursor-pointer ${
                    selected
                      ? 'bg-brand-blue text-white border-brand-blue shadow-sm ring-2 ring-brand-blue/25'
                      : errors.impressaoGeral
                      ? 'bg-white text-slate-700 border-rose-300 hover:border-brand-blue'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue hover:text-brand-blue'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mt-2 px-0.5">
            <span>1. Não gostou nem um pouco</span>
            <span>5. Gostou muito</span>
          </div>
        </div>
        {errors.impressaoGeral && (
          <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1.5">
            <i className="fa-solid fa-triangle-exclamation"></i> {errors.impressaoGeral}
          </p>
        )}
      </fieldset>

      {/* Pergunta 6: entry.266070619 */}
      <div className="space-y-2">
        <label
          htmlFor={`eval-${instanceId}-266070619`}
          className="block text-xs sm:text-[13px] font-bold text-navy-900 font-heading leading-relaxed"
        >
          No espaço abaixo, fique à vontade para acrescentar outras impressões ou opiniões/e ou sugestões, elas serão bem-vindas.
        </label>
        <textarea
          id={`eval-${instanceId}-266070619`}
          rows={3}
          value={sugestoes}
          onChange={(e) => setSugestoes(e.target.value)}
          placeholder="Escreva aqui suas impressões, opiniões ou sugestões (opcional)..."
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-xs sm:text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all bg-white resize-y"
        />
      </div>

      {/* Botão Enviar */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80">
        <span className="text-[11px] text-slate-500">
          Suas respostas contribuem diretamente para a evolução do portal.
        </span>
        <div className="flex items-center gap-2.5 ml-auto">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs font-heading transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-brand-blue hover:bg-navy-900 text-white font-bold text-xs sm:text-sm font-heading shadow-sm transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i>
                <span>Enviando...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-paper-plane"></i>
                <span>Enviar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};
