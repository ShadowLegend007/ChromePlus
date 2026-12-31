import iconUrl from '../../../assets/icons/icon-128.png';

export function BrandLogo({ size = 28 }) {
  return (
    <img
      src={iconUrl}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      style={{
        display: 'block',
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '7px',
        objectFit: 'cover'
      }}
    />
  );
}
