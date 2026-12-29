import type {
  UseTypographyBaseAttrsAlign,
  UseTypographyBaseAttrsOptions,
  UseTypographyBaseAttrsReturn,
} from './types';
import cn from './typography-base.module.scss';

const alignClasses: Record<UseTypographyBaseAttrsAlign, string | undefined> = {
  center: cn.alignCenter,
  left: cn.alignLeft,
  right: cn.alignRight,
};

export function useTypographyBaseAttrs(
  options: MaybeRefOrGetter<UseTypographyBaseAttrsOptions>,
): ComputedRef<UseTypographyBaseAttrsReturn> {
  return computed(() => {
    const { align, caps, maxLines = 0 } = toValue(options);
    return {
      classes: [
        cn.root,
        align && alignClasses[align],
        caps && cn.caps,
        maxLines === 1 && cn.singleLine,
        maxLines > 1 && cn.clamped,
      ].filter(value => !!value) as string[],
      style: { '--max-lines': maxLines > 1 ? maxLines : undefined },
    };
  });
}
