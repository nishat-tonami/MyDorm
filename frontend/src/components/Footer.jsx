export default function Footer() {
  return (
    <footer className="bg-[#3a3a3a] pt-14 pb-0" id="contact">
      <div className="max-w-[1060px] mx-auto px-10 grid grid-cols-2 gap-12 pb-12">

        {/* Logo + description */}
        <div>
          <div className="font-heading text-2xl font-black text-primary mb-3">
            MyDorm
          </div>

          <p className="text-sm text-[#aaa] leading-relaxed max-w-[300px]">
            A simple and organized platform that helps students and dorm administrators
            manage everyday dormitory tasks with less hassle.
          </p>
        </div>

        {/* Developed by */}
        <div>
          <h4 className="text-sm font-semibold text-white mb-4">
            Developed by
          </h4>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-base font-semibold text-[#ddd] mb-1">
                Nishat Anjum Tonami
              </p>
              <p className="text-xs text-[#888] leading-relaxed">
                nishat.tonami121@gmail.com<br />
                +880 1700-000001
              </p>
            </div>

            <div>
              <p className="text-base font-semibold text-[#ddd] mb-1">
                Nabila Tabassum
              </p>
              <p className="text-xs text-[#888] leading-relaxed">
                nabila.tabassum036@gmail.com<br />
                +880 1700-000002
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="max-w-[1060px] mx-auto px-10 border-t border-[#4a4a4a] py-4 text-center">
        <p className="text-xs text-[#666]">
          © 2026 MyDorm. All rights reserved.
        </p>
      </div>
    </footer>
  )
}