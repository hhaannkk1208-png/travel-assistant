import './FlightCard.css'

export type FlightInfo = {
  flightNo: string
  terminal: string
  departTime: string
  arriveTime: string
}

type Props = {
  title: string
  value: FlightInfo
  onChange: (v: FlightInfo) => void
}

export default function FlightCard({ title, value, onChange }: Props) {
  return (
    <section className="flight-card" aria-label={title}>
      <h3 className="flight-card-title">{title}</h3>
      <div className="flight-fields">
        <div className="field">
          <label>班機</label>
          <input
            type="text"
            value={value.flightNo}
            onChange={(e) => onChange({ ...value, flightNo: e.target.value })}
            placeholder="例：BR123"
            aria-label="班機"
          />
        </div>
        <div className="field">
          <label>航廈</label>
          <input
            type="text"
            value={value.terminal}
            onChange={(e) => onChange({ ...value, terminal: e.target.value })}
            placeholder="例：第一航廈"
            aria-label="航廈"
          />
        </div>
        <div className="field">
          <label>出發時間</label>
          <input
            type="datetime-local"
            value={value.departTime}
            onChange={(e) => onChange({ ...value, departTime: e.target.value })}
            aria-label="出發時間"
          />
        </div>
        <div className="field">
          <label>抵達時間</label>
          <input
            type="datetime-local"
            value={value.arriveTime}
            onChange={(e) => onChange({ ...value, arriveTime: e.target.value })}
            aria-label="抵達時間"
          />
        </div>
      </div>
    </section>
  )
}
