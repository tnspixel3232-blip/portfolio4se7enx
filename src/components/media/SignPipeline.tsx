const STEPS = [
  { code: '01', label: 'Camera', detail: 'webcam frame' },
  { code: '02', label: 'MediaPipe', detail: '21 landmarks' },
  { code: '03', label: 'Normalise', detail: '63 features' },
  { code: '04', label: 'Classifier', detail: 'Random Forest' },
  { code: '05', label: 'Gate', detail: 'confidence + stability' },
  { code: '06', label: 'Arduino', detail: 'LED via serial' },
];

export default function SignPipeline() {
  return (
    <div>
      <div className="pipeline" role="img" aria-label="Pipeline: camera, MediaPipe landmarks, normalisation, classifier, stability gate, Arduino output">
        {STEPS.map((step, index) => (
          <div key={step.code} style={{ display: 'contents' }}>
            <div className="pipeline__step">
              <span>{step.code}</span>
              <span>{step.label}</span>
              <span className="micro" style={{ letterSpacing: '0.1em' }}>
                {step.detail}
              </span>
            </div>
            {index < STEPS.length - 1 ? <div className="pipeline__arrow" aria-hidden="true" /> : null}
          </div>
        ))}
      </div>
      <p className="micro" style={{ marginTop: 10 }}>
        TWO CLASSES ONLY — ON / OFF. NOT A SIGN-LANGUAGE TRANSLATION SYSTEM.
      </p>
    </div>
  );
}
