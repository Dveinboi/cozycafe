import { NextPage } from 'next';
import { useRouter } from 'next/router';

const UsernamePage: NextPage = () => {
    const { query } = useRouter();

    return (
        <div>
            <h1>This is an {query.username}Page</h1>
        </div>
    );
};

export default UsernamePage;