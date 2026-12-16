import { Outlet } from 'react-router-dom'
import HeaderAdmin from '../components/HeaderAdmin'

const AdminTemplate = () => {
  return (
    <div className='container'>
      <div className='row'>
        <div className='col-3'>
            <HeaderAdmin/>
        </div>
        <main className='col-9'>
            <Outlet/>
        </main>
      </div>
    </div>
  )
}

export default AdminTemplate
